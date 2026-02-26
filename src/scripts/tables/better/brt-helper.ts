import { CONSTANTS } from "../../constants/constants.ts";
import { BRTUtils } from "../../core/utils.ts";
import Logger from "../../lib/Logger.ts";
import CompendiumsHelpers from "../../lib/compendiums-helpers.ts";
import ItemPilesHelpers from "../../lib/item-piles-helpers.ts";
import { getCompendiumCollection } from "../../lib/getters.ts";
import { BRTHarvestHelpers } from "../harvest/harvest-helpers.ts";
import { Iter } from "it-al";
import { getFlag, setFlag } from "../../../utils/flags.ts";
import type { MaybeToObjectType } from "../../../types.ts";

export class BRTBetterHelpers {
    static async tryRoll(rollFormula: string | null | undefined, defaultValue = 1) {
        try {
            if (rollFormula == null || rollFormula?.trim() === "" || rollFormula === "1") {
                return 1;
            } else {
                try {
                    const result = (await new Roll(rollFormula).roll()).total || defaultValue;
                    return result;
                } catch (e) {
                    Logger.debug((e as Error).message, false, e);
                    const roll = Roll.create(rollFormula);
                    const rest = (await roll.evaluate()).total || defaultValue;
                    return rest;
                }
            }
        } catch (e) {
            Logger.error((e as Error).message, false, e);
            return defaultValue;
        }
    }

    static tryRollSync(rollFormula: string | null | undefined, defaultValue = 1) {
        try {
            if (rollFormula == null || rollFormula?.trim() === "" || rollFormula === "1") {
                return 1;
            } else {
                try {
                    const rest = new Roll(rollFormula).evaluateSync().total || defaultValue;
                    return rest;
                } catch (e) {
                    Logger.debug((e as Error).message, false, e);
                    const roll = Roll.create(rollFormula);
                    const rest = roll.evaluateSync().total || defaultValue;
                    return rest;
                }
            }
        } catch (e) {
            Logger.error((e as Error).message, false, e);
            return defaultValue;
        }
    }

    /**
     * we can provide a formula on how many times we roll on the table.
     * @deprecated maybe to remove they are all use the same flag property ?
     * @returns {Number} how many times to roll on this table
     */
    static async rollsAmount(table: RollTable) {
        const brtTypeToCheck = BRTUtils.retrieveBRTType(table);
        switch (brtTypeToCheck) {
        }
        if (brtTypeToCheck === CONSTANTS.TABLE_TYPE_BETTER) {
            const rollFormula = table.getFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.GENERIC_AMOUNT_KEY);
            return await BRTBetterHelpers.tryRoll(rollFormula);
        } else if (brtTypeToCheck === CONSTANTS.TABLE_TYPE_LOOT) {
            const rollFormula = table.getFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.LOOT_AMOUNT_KEY);
            return await BRTBetterHelpers.tryRoll(rollFormula);
        } else if (brtTypeToCheck === CONSTANTS.TABLE_TYPE_HARVEST) {
            const rollFormula = table.getFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.HARVEST_AMOUNT_KEY);
            return await BRTBetterHelpers.tryRoll(rollFormula);
        } else {
            const rollFormula = table.getFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.GENERIC_AMOUNT_KEY);
            return await BRTBetterHelpers.tryRoll(rollFormula);
        }
    }

    static async retrieveDocumentFromResultOnlyUuid(result: TableResult, throwError: boolean) {
        return BRTBetterHelpers.retrieveDocumentFromResult(result, throwError, true);
    }

    static async retrieveDocumentFromResult(result: TableResult, throwError: boolean, onlyUuid = false) {
        let findDocument = null;
        let docUuid = foundry.utils.getProperty(
            result,
            `flags.${CONSTANTS.MODULE_ID}.${CONSTANTS.FLAGS.GENERIC_RESULT_UUID}`,
        );
        if (docUuid) {
            if (onlyUuid) {
                findDocument = fromUuidSync(docUuid);
            } else {
                findDocument = await fromUuid(docUuid);
            }
        }
        if (!findDocument) {
            if (result.type === CONST.TABLE_RESULT_TYPES.COMPENDIUM) {
                // Compendium.world.prodottifiniti.Item.cGvOfBMe8XQjL8ra
                let compendium = await getCompendiumCollection(result.documentCollection, true, false);
                if (!compendium) {
                    if (throwError) {
                        throw Logger.error(`Compendium ${result.documentCollection} was not found`);
                    } else {
                        Logger.warn(`Compendium ${result.documentCollection} was not found`);
                        return null;
                    }
                }
                if (onlyUuid) {
                    //findDocument = compendium?.contents.find((m) => m.id === `${result.documentId}`);
                    findDocument = CompendiumsHelpers.getDocumentCompendiumSync(compendium.metadata.id, {
                        id: result.documentId,
                    });
                } else {
                    // findDocument = (await compendium?.getDocuments()).find((m) => m.id === `${result.documentId}`);
                    findDocument = await CompendiumsHelpers.getDocumentCompendiumAsync(compendium.metadata.id, {
                        id: result.documentId,
                    });
                }

                if (!findDocument) {
                    if (throwError) {
                        throw Logger.error(
                            `The "${result.documentId}" document was not found in Compendium ${result.documentCollection}`,
                        );
                    } else {
                        Logger.warn(
                            `The "${result.documentId}" document was not found in Compendium ${result.documentCollection}`,
                        );
                        return null;
                    }
                }
            } else if (result.type === CONST.TABLE_RESULT_TYPES.DOCUMENT) {
                let collection = game.collections.get(result.documentCollection);
                if (!collection) {
                    if (throwError) {
                        throw Logger.error(`Collection ${result.documentCollection} was not found`);
                    } else {
                        Logger.warn(`Collection ${result.documentCollection} was not found`);
                        return null;
                    }
                }
                if (collection) {
                    if (onlyUuid) {
                        findDocument = collection.contents.find((m) => m.id === `${result.documentId}`);
                    } else {
                        findDocument = collection.contents.find((m) => m.id === `${result.documentId}`);
                        // findDocument = (await collection.getDocuments()).find((m) => m.id === `${result.documentId}`);
                    }
                    // let findDocument = compendium.contents.find((m) => m.id === `${result.documentId}`);
                    if (!findDocument) {
                        if (throwError) {
                            throw Logger.error(
                                `The "${result.documentId}" document was not found in collection ${result.documentCollection}`,
                            );
                        } else {
                            Logger.warn(
                                `The "${result.documentId}" document was not found in collection ${result.documentCollection}`,
                            );
                            return null;
                        }
                    }
                } else {
                    findDocument = fromUuid(`${result.documentName}.${result.documentId}`); // Actor.KjoEEN077oSC4WG4
                    if (!findDocument) {
                        if (throwError) {
                            throw Logger.error(
                                `The "${result.documentId}" document was not found in collection ${result.documentName}.${result.documentId}`,
                            );
                        } else {
                            Logger.warn(
                                `The "${result.documentId}" document was not found in collection ${result.documentName}.${result.documentId}`,
                            );
                            return null;
                        }
                    }
                }
            }
        }
        if (!findDocument) {
            Logger.debug(
                `The uuid can be retrieved only from result type '${CONST.TABLE_RESULT_TYPES.COMPENDIUM}' or '${CONST.TABLE_RESULT_TYPES.DOCUMENT}'`,
            );
            findDocument = null;
        }
        return findDocument;
    }

    static async updateTableResult(resultToUpdate: TableResult) {
        let isUpdate = false;
        // , noFlag = false
        let result = resultToUpdate instanceof TableResult ? resultToUpdate.toObject(false) : resultToUpdate;
        result.isText = result.type === CONST.TABLE_RESULT_TYPES.TEXT;
        result.isDocument = result.type === CONST.TABLE_RESULT_TYPES.DOCUMENT;
        result.isCompendium = result.type === CONST.TABLE_RESULT_TYPES.COMPENDIUM;
        result.img = result.icon || result.img || CONFIG.RollTable.resultIcon;
        result.text = TextEditor.decodeHTML(result.text);

        result.innerText = result.text || "";
        // Remove html code base
        result.innerText = result.innerText.replaceAll("</p>", "");
        result.innerText = result.innerText.replaceAll("<p>", "");
        result.innerText = result.innerText.trim();

        result.html = result.text;
        result.textOriginal = result.text;
        result.uuid = resultToUpdate.uuid ?? "";
        const resultDoc = await BRTBetterHelpers.retrieveDocumentFromResultOnlyUuid(result, false);
        result.uuidDoc = resultDoc?.uuid ?? "";
        result.isStackable = false;

        // grab the formula
        // result.qtFormula = foundry.utils.getProperty(result, `flags.${CONSTANTS.MODULE_ID}.${CONSTANTS.FLAGS.}`;
        const currentUuid = foundry.utils.getProperty(
            result,
            `flags.${CONSTANTS.MODULE_ID}.${CONSTANTS.FLAGS.GENERIC_RESULT_UUID}`,
        );
        const currentOriginalName = foundry.utils.getProperty(
            result,
            `flags.${CONSTANTS.MODULE_ID}.${CONSTANTS.FLAGS.GENERIC_RESULT_ORIGINAL_NAME}`,
        );
        const currentCustomName = foundry.utils.getProperty(
            result,
            `flags.${CONSTANTS.MODULE_ID}.${CONSTANTS.FLAGS.GENERIC_RESULT_CUSTOM_NAME}`,
        );
        const currentOriginalIcon = foundry.utils.getProperty(
            result,
            `flags.${CONSTANTS.MODULE_ID}.${CONSTANTS.FLAGS.GENERIC_RESULT_ORIGINAL_ICON}`,
        );
        const currentCustomIcon = foundry.utils.getProperty(
            result,
            `flags.${CONSTANTS.MODULE_ID}.${CONSTANTS.FLAGS.GENERIC_RESULT_CUSTOM_ICON}`,
        );
        const currentOriginalQuantity = foundry.utils.getProperty(
            result,
            `flags.${CONSTANTS.MODULE_ID}.${CONSTANTS.FLAGS.GENERIC_RESULT_ORIGINAL_QUANTITY}`,
        );
        const currentCustomQuantity = foundry.utils.getProperty(
            result,
            `flags.${CONSTANTS.MODULE_ID}.${CONSTANTS.FLAGS.GENERIC_RESULT_CUSTOM_QUANTITY}`,
        );

        const currentCustomQuantityOLD = foundry.utils.getProperty(
            result,
            `flags.${CONSTANTS.MODULE_ID}.${CONSTANTS.FLAGS.RESULTS_FORMULA_KEY_FORMULA}`,
        );

        if (result.isDocument || result.isCompendium) {
            if (result.uuidDoc && (!currentUuid || currentUuid !== result.uuidDoc)) {
                foundry.utils.setProperty(
                    result,
                    `flags.${CONSTANTS.MODULE_ID}.${CONSTANTS.FLAGS.GENERIC_RESULT_UUID}`,
                    result.uuidDoc,
                );
                isUpdate = true;
            }
            // Little patch for old value
            if (currentCustomQuantityOLD && !currentCustomQuantity) {
                foundry.utils.setProperty(
                    result,
                    `flags.${CONSTANTS.MODULE_ID}.${CONSTANTS.FLAGS.GENERIC_RESULT_CUSTOM_QUANTITY}`,
                    currentCustomQuantityOLD,
                );
                foundry.utils.setProperty(
                    result,
                    `flags.${CONSTANTS.MODULE_ID}.${CONSTANTS.FLAGS.RESULTS_FORMULA_KEY_FORMULA}`,
                    "",
                );
            }

            if (
                result.quantity &&
                currentOriginalQuantity !== result.quantity &&
                currentCustomQuantity &&
                currentCustomQuantity !== result.quantity
            ) {
                foundry.utils.setProperty(
                    result,
                    `flags.${CONSTANTS.MODULE_ID}.${CONSTANTS.FLAGS.GENERIC_RESULT_ORIGINAL_QUANTITY}`,
                    result.quantity,
                );
                isUpdate = true;
            }

            if (result.documentCollection === "JournalEntry") {
                if (result.uuidDoc) {
                    result.isJournal = true;
                    const journalEntry = await fromUuid(result.uuidDoc);
                    if (journalEntry?.pages.size > 0) {
                        const sortedArray = journalEntry.pages.contents.sort((a, b) => a.sort - b.sort);
                        const journalPages = [];
                        journalPages.push({
                            uuid: "",
                            name: "",
                        });
                        for (const page of sortedArray) {
                            journalPages.push({
                                uuid: page.uuid,
                                name: page.name,
                            });
                        }
                        result.journalPages = journalPages;
                    } else {
                        result.journalPages = [];
                    }
                }
            }

            // Try to check if item is stackable
            if (result.uuidDoc) {
                let resultDocType = null;
                if (resultDoc?.documentName) {
                    resultDocType = resultDoc?.documentName;
                } else if (resultDoc.pack && game.packs.get(resultDoc.pack)) {
                    resultDocType = game.packs.get(resultDoc.pack)?.documentClass?.documentName;
                } else if (resultDoc.documentCollection && game.packs.get(resultDoc.documentCollection)) {
                    resultDocType = game.packs.get(resultDoc.documentCollection)?.documentClass?.documentName;
                } else if (resultDoc.documentCollection) {
                    resultDocType = resultDoc.documentCollection;
                }

                if (resultDocType === "Item" || result.uuidDoc.includes("Item.")) {
                    //  && ItemPilesHelpers.isStackable(resultDoc)
                    result.isStackable = true;
                } else if (resultDocType === "Actor" || result.uuidDoc.includes("Actor.")) {
                    result.isStackable = true;
                } else if (resultDocType === "RollTable" || result.uuidDoc.includes("RollTable.")) {
                    result.isStackable = true;
                }
            } else {
                // TODO to many problem but the logic was right ?
                // result.drawn = true;
            }
        }

        if (
            result.text &&
            currentOriginalName !== result.text &&
            currentCustomName &&
            currentCustomName !== result.text
        ) {
            foundry.utils.setProperty(
                result,
                `flags.${CONSTANTS.MODULE_ID}.${CONSTANTS.FLAGS.GENERIC_RESULT_ORIGINAL_NAME}`,
                result.text,
            );
            isUpdate = true;
        }
        if (result.text && !currentCustomName) {
            foundry.utils.setProperty(
                result,
                `flags.${CONSTANTS.MODULE_ID}.${CONSTANTS.FLAGS.GENERIC_RESULT_CUSTOM_NAME}`,
                result.text,
            );
            isUpdate = true;
        }

        if (result.img && currentOriginalIcon !== result.img && currentCustomIcon && currentCustomIcon !== result.img) {
            foundry.utils.setProperty(
                result,
                `flags.${CONSTANTS.MODULE_ID}.${CONSTANTS.FLAGS.GENERIC_RESULT_ORIGINAL_ICON}`,
                result.img,
            );
            isUpdate = true;
        }
        if (result.img && !currentCustomIcon) {
            foundry.utils.setProperty(
                result,
                `flags.${CONSTANTS.MODULE_ID}.${CONSTANTS.FLAGS.GENERIC_RESULT_CUSTOM_ICON}`,
                result.img,
            );
            isUpdate = true;
        }

        // Try to update the original result image
        if (!result.img || result.img === CONFIG.RollTable.resultIcon) {
            result.img = currentCustomIcon || resultDoc?.img || CONFIG.RollTable.resultIcon;
        }

        return {
            result: result,
            isUpdate: isUpdate,
        };
    }

    static async getAvailableRange(table: RollTable, brtType: BRT.Type, roll: Roll) {
        let undrawnResults = table.results.filter((r) => !r.drawn);
        if (!undrawnResults.length) {
            Logger.warn(game.i18n.localize("TABLE.NoAvailableResults"), true);
            return [Infinity, -Infinity];
        }

        const shouldUseDynamicDcOnTable = table.getFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.HARVEST_USE_DYNAMIC_DC);

        // If the table is a harvest table and the dynamic dc is enabled, we need to update the available results
        if (shouldUseDynamicDcOnTable && brtType === CONSTANTS.TABLE_TYPE_HARVEST) {
            const availableTmp = [];
            for (const result of undrawnResults) {
                const dynamicDcFormula = result.getFlag(
                    CONSTANTS.MODULE_ID,
                    CONSTANTS.FLAGS.HARVEST_RESULT_DYNAMIC_DC_VALUE,
                );
                if (dynamicDcFormula) {
                    const dynamicDcValue = BRTHarvestHelpers.prepareValueDynamicDcSync(dynamicDcFormula);
                    const brtAvailable = foundry.utils.deepClone(result);
                    brtAvailable.setFlag(
                        CONSTANTS.MODULE_ID,
                        CONSTANTS.FLAGS.HARVEST_RESULT_DYNAMIC_DC_VALUE,
                        dynamicDcValue,
                    );
                    availableTmp.push(brtAvailable);
                } else {
                    availableTmp.push(result);
                }
            }
            undrawnResults = availableTmp;
        }

        // Ensure that results are available within the minimum/maximum range
        let minRoll = (await roll.reroll({ minimize: true })).total;
        let maxRoll = (await roll.reroll({ maximize: true })).total;
        const [lower, upper] = Iter.from(undrawnResults).pluck("range").unzip();

        const [min, max] = [Math.min(...lower), Math.max(...upper)];
        // if we are out of range, we may need to normalize the table
        if (min > maxRoll || max < minRoll) {
            if (game.settings.get(CONSTANTS.MODULE_ID, "forceNormalizeIfNoResultAreDrawn")) {
                await table.reset();
                await table.update({
                    results: table.results.map((result) => ({
                        _id: result.id,
                        weight: result.range[1] - (result.range[0] - 1),
                    })),
                });
                await table.normalize();
                roll = Roll.create(table.formula ?? "");
                minRoll = (await roll.reroll({ minimize: true })).total;
                maxRoll = (await roll.reroll({ maximize: true })).total;

                const availableRange = await BRTBetterHelpers.getAvailableRange(table, brtType, roll);
                if (availableRange[0] > maxRoll || availableRange[1] < minRoll) {
                    Logger.error(
                        "Sorry i tried everything ! No results can possibly be drawn from this table and formula.",
                        true,
                        table,
                    );
                    return [Infinity, -Infinity];
                }
            } else {
                Logger.warn("No results can possibly be drawn from this table and formula.", true, table);
                return [Infinity, -Infinity];
            }
        }
    }

    static async retrieveAvailableRange(table: RollTable) {
        // Ensure that at least one non-drawn result remains
        let availableResults = table.results.filter((r) => !r.drawn);
        if (!availableResults.length) {
            Logger.warn(game.i18n.localize("TABLE.NoAvailableResults"), true);
            return [Infinity, -Infinity];
        }

        const brtTypeToCheck = BRTUtils.retrieveBRTType(table);

        const useDynamicDcOnTable = getFlag(table, CONSTANTS.FLAGS.HARVEST_USE_DYNAMIC_DC);
        if (useDynamicDcOnTable && brtTypeToCheck === CONSTANTS.TABLE_TYPE_HARVEST) {
            const availableTmp = [];
            for (const result of availableResults) {
                const dynamicDcFormula = getFlag(result, CONSTANTS.FLAGS.HARVEST_RESULT_DYNAMIC_DC_VALUE);
                if (dynamicDcFormula) {
                    const dynamicDcValue = BRTHarvestHelpers.prepareValueDynamicDcSync(dynamicDcFormula);
                    const brtAvailable = foundry.utils.deepClone(result);
                    setFlag(
                        brtAvailable as MaybeToObjectType<TableResult>,
                        CONSTANTS.FLAGS.HARVEST_RESULT_DYNAMIC_DC_VALUE,
                        dynamicDcValue,
                    );
                    availableTmp.push(brtAvailable);
                } else {
                    availableTmp.push(result);
                }
            }
            availableResults = availableTmp;
        }

        // // Ensure that results are available within the minimum/maximum range
        // const minRoll = (await roll.reroll({ minimize: true })).total;
        // const maxRoll = (await roll.reroll({ maximize: true })).total;
        const availableRange = availableResults.reduce(
            (range, result) => {
                const r = result.range;
                if (!range[0] || r[0] < range[0]) range[0] = r[0];
                if (!range[1] || r[1] > range[1]) range[1] = r[1];
                return range;
            },
            [Infinity, -Infinity],
        );

        const [lower, upper] = Iter.from(availableResults).pluck("range").unzip();
        return [Math.min(...lower), Math.max(...upper)];
    }
}
