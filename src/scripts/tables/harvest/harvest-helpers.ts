import { RollTableToActorHelpers } from "~/scripts/apps/rolltable-to-actor/rolltable-to-actor-helpers.ts";
import { CONSTANTS } from "~/scripts/constants/constants.ts";
import { BRTBetterHelpers } from "~/scripts/tables/better/brt-helper.ts";
import { BetterResults } from "~/scripts/core/brt-table-results.ts";
import { HarvestChatCard } from "~/scripts/tables/harvest/harvest-chat-card.ts";
import { BRTUtils } from "~/scripts/core/utils.ts";
import { BetterRollTable } from "~/scripts/core/brt-table.ts";
import SETTINGS from "~/scripts/constants/settings.ts";
import Logger from "~/scripts/lib/Logger.ts";
import ItemPilesHelpers from "~/scripts/lib/item-piles-helpers.ts";
import {
    isRealBoolean,
    isRealNumber,
    parseAsArray,
    tryToConvertToNumber,
    tryToConvertToNumberSync,
} from "../../lib/lib";
import { assertsRollTable, getRollTable, getRollTableSync } from "../../lib/getters";
import { Iter } from "it-al";
import { getFlag } from "~/utils/flags.ts";
import { castArray } from "~/utils/array.ts";

export class BRTHarvestHelpers {
    /**
     * Roll a table an add the resulting harvest to a given token.
     *
     * @param {RollTable} tableEntity
     * @param {TokenDocument} token
     * @param {options} object
     * @returns
     */
    static async addHarvestToSelectedToken(
        tableEntity: RollTable,
        token: TokenDocument | null,
        options: BetterRollTableOptions = {},
    ) {
        let tokenstack = [];
        if (null == token && canvas.tokens!.controlled.length === 0) {
            return Logger.error("Please select a token first");
        } else {
            tokenstack = token ? castArray(token) : canvas.tokens!.controlled;
        }
        Logger.info("Harvest generation started.");

        const brtTable = new BetterRollTable(tableEntity, options);
        await brtTable.initialize();

        for (const token of tokenstack) {
            Logger.info(`Harvest generation started on token '${token.name}'`, true);
            /*
            await ItemPilesHelpers.populateActorOrTokenViaTable(token, tableEntity, options);

            const currencyString = tableEntity.getFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.LOOT_CURRENCY_STRING_KEY);
            const currencyData = ItemPilesHelpers.generateCurrenciesStringFromString(currencyString);
            await ItemPilesHelpers.addCurrencies(token, currencyData);
            */

            const resultsBrt = await brtTable.betterRoll();
            const rollMode = brtTable.rollMode;
            const roll = brtTable.mainRoll;

            const results = resultsBrt?.results;
            const br = new BetterResults(
                tableEntity,
                results,
                options?.stackResultsWithBRTLogic,
                options?.rollAsTableType,
            );
            const betterResults = await br.buildResults();

            await ItemPilesHelpers.populateActorOrTokenViaTableResults(token, results);

            Logger.info(`Harvest generation ended on token '${token.name}'`, true);

            if (isRealBoolean(options.displayChat)) {
                if (!options.displayChat) {
                    continue;
                }
            }

            const harvestChatCard = new HarvestChatCard(betterResults, rollMode, roll);
            await harvestChatCard.createChatCard(tableEntity);
        }
        Logger.info("Harvest generation complete.");
        return;
    }

    /**
     *
     * @param {*} tableEntity
     */
    static async generateHarvest(tableEntity: RollTable, options: BetterRollTableOptions = {}) {
        const brtTable = new BetterRollTable(tableEntity, options);
        await brtTable.initialize();

        const resultsBrt = await brtTable.betterRoll();

        const isTokenActor = brtTable.options?.isTokenActor;
        const stackSame = brtTable.options?.stackSame;
        const itemLimit = brtTable.options?.itemLimit;

        const rollMode = brtTable.rollMode;
        const roll = brtTable.mainRoll;

        const results = resultsBrt?.results;
        const br = new BetterResults(tableEntity, results, options?.stackResultsWithBRTLogic, options?.rollAsTableType);
        const betterResults = await br.buildResults();

        const actor = await BRTHarvestHelpers.createActor(tableEntity);
        // await RollTableToActorHelpers.addItemsToActorOld(actor, betterResults, stackSame, itemLimit);
        await ItemPilesHelpers.populateActorOrTokenViaTableResults(actor, results);

        // if (game.settings.get(CONSTANTS.MODULE_ID, CONSTANTS.ALWAYS_SHOW_GENERATED_HARVEST_AS_MESSAGE)) {
        if (isRealBoolean(options.displayChat)) {
            if (!options.displayChat) {
                return;
            }
        }

        const harvestChatCard = new HarvestChatCard(betterResults, rollMode, roll);
        await harvestChatCard.createChatCard(tableEntity);
        // }
    }

    static async generateChatHarvest(tableEntity, options = {}) {
        const brtTable = new BetterRollTable(tableEntity, options);
        await brtTable.initialize();
        const resultsBrt = await brtTable.betterRoll();

        const rollMode = brtTable.rollMode;
        const roll = brtTable.mainRoll;
        const results = resultsBrt?.results;

        const br = new BetterResults(tableEntity, results, options?.stackResultsWithBRTLogic, options?.rollAsTableType);
        const betterResults = await br.buildResults();

        const harvestChatCard = new HarvestChatCard(betterResults, rollMode, roll);

        await harvestChatCard.createChatCard(tableEntity);
    }

    static async createActor(table: RollTable, overrideName?: string) {
        const actorName = overrideName || getFlag(table, CONSTANTS.FLAGS.HARVEST_ACTOR_NAME_KEY);
        let actor = game.actors.getName(actorName);
        if (!actor) {
            actor = await Actor.create({
                name: actorName || "New Harvest",
                type: game.itempiles.API.ACTOR_CLASS_TYPE as Actor.SubType, // game.settings.get(CONSTANTS.MODULE_ID, SETTINGS.DEFAULT_ACTOR_NPC_TYPE),
                img: `modules/${CONSTANTS.MODULE_ID}/assets/artwork/chest.webp`,
                sort: 12000,
                token: { actorLink: true },
            });
        }

        return actor;
    }

    /**
     *
     * @param {string} dynamicDcValue
     * @param {number} dc
     * @param {string} skill
     * @returns {boolean}
     */
    static calculateDynamicDcSync(dynamicDcValue: string, dc: number, skill: string) {
        if (!isRealNumber(dc) || parseInt(dc) <= 0) return false;

        if (!skill) return false;

        const mapDynamicDc = BRTHarvestHelpers.prepareMapDynamicDcSync(dynamicDcValue);
        const skillTrimmed = skill.trim();
        if (!mapDynamicDc.has(skillTrimmed)) return false;

        return mapDynamicDc.get(skillTrimmed)! <= parseInt(dc);
    }

    /**
     * takes a string like "dex=10,str=20" and returns a map with the skill as key and the dc as value
     * @param {string} dynamicDcValue
     * @returns {Map<string,string>}
     */
    static prepareMapDynamicDcSync(dynamicDcValue: string) {
        const dynamicDcValues = dynamicDcValue.split(",");
        const mapDynamicDc = Iter.from(dynamicDcValues)
            .filter((x) => x.includes("="))
            // Note: Technically, the second part could be a formula like 20d20cs>=10 so there would be two `=` in the string.
            // We don't support this yet.
            .map((x) => x.split("=").map((s) => s.trim()))
            .map(([skillEntry, dcEntry]) => [skillEntry, BRTBetterHelpers.tryRollSync(dcEntry)] as const)
            .toMap();
        return mapDynamicDc;
    }

    /**
     * Takes in a string like "dex=10,str=1d20+5" and returns a string like "dex=10,str=12"
     * @param {string} dynamicDcValue
     * @returns {string} A joiner string of value X=10,Y=20
     */
    static prepareValueDynamicDcSync(dynamicDcValue: string) {
        const mapDynamicDc = BRTHarvestHelpers.prepareMapDynamicDcSync(dynamicDcValue);
        return Iter.from(mapDynamicDc)
            .map((kv) => kv.join("="))
            .join(",")
            .trim();
    }

    /**
     * Utility method to retrieve the minimal dc value present on the table
     * @param {RollTable|string|UUID} tableResolvable
     * @returns {Promise<number>} The minimal dc founded or 0 otherwise
     */
    static async retrieveMinDCOnTable(tableResolvable: RollTable | string) {
        const table = await assertsRollTable(getRollTable(tableResolvable));
        const dcs: number[] = [];
        const results = table.results?.contents ?? [];

        const useDynamicDcOnTable = table.getFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.HARVEST_USE_DYNAMIC_DC);
        for (const result of results) {
            if (useDynamicDcOnTable) {
                const dynamicDcValue = result.getFlag(
                    CONSTANTS.MODULE_ID,
                    CONSTANTS.FLAGS.HARVEST_RESULT_DYNAMIC_DC_VALUE,
                );
                if (dynamicDcValue) {
                    const mapDynamicDc = BRTHarvestHelpers.prepareMapDynamicDcSync(dynamicDcValue);
                    dcs.push(...Iter.from(mapDynamicDc.values()).map(tryToConvertToNumberSync));
                }
            } else {
                const dcValue = result.getFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.HARVEST_DC_VALUE_KEY);
                dcs.push(tryToConvertToNumberSync(dcValue));
            }
        }
        return Math.min(...dcs);
    }

    /**
     * Utility method to retrieve the minimal dc value present on the table
     * @param {RollTable|string|UUID} tableEntity
     * @returns {number} The minimal dc founded or 0 otherwise
     */
    static retrieveMinDCOnTableSync(tableResolvable: RollTable | string) {
        const table = assertsRollTable(getRollTableSync(tableResolvable));
        const dcs: number[] = [];
        const results = table.results?.contents ?? [];

        const useDynamicDcOnTable = table.getFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.HARVEST_USE_DYNAMIC_DC);
        for (const result of results) {
            if (useDynamicDcOnTable) {
                const dynamicDcValue = result.getFlag(
                    CONSTANTS.MODULE_ID,
                    CONSTANTS.FLAGS.HARVEST_RESULT_DYNAMIC_DC_VALUE,
                );
                if (dynamicDcValue) {
                    const mapDynamicDc = BRTHarvestHelpers.prepareMapDynamicDcSync(dynamicDcValue);
                    dcs.push(...Iter.from(mapDynamicDc.values()).map(tryToConvertToNumberSync));
                }
            } else {
                const dcValue = result.getFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.HARVEST_DC_VALUE_KEY);
                dcs.push(tryToConvertToNumberSync(dcValue));
            }
        }
        return Math.min(...dcs);
    }
}
