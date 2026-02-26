import { BRTBetterHelpers } from "../tables/better/brt-helper";
import { CONSTANTS } from "../constants/constants";
import { getRollMode, isRealBoolean, isRealBooleanOrElseNull, isRealNumber, parseAsArray } from "../lib/lib";
import SETTINGS from "../constants/settings";
import Logger from "../lib/Logger";
import { getRollTable, getCompendiumCollection } from "../lib/getters";
import type { Prettify } from "it-al";
import { randomItem } from "../../utils/array";
import { TableRollOptions } from "../lib/TableRollOptions";
import type { Values } from "../../types";

export class BRTUtils {
    static addRollModeToChatData(chatData: ChatMessage.CreateData, rollMode: foundry.CONST.DICE_ROLL_MODES) {
        rollMode = rollMode ?? game.settings.get("core", "rollMode");
        if (foundry.utils.getProperty(chatData, `flags.${CONSTANTS.MODULE_ID}.${CONSTANTS.FLAGS.HIDDEN_TABLE}`)) {
            rollMode = "gmroll";
        }

        switch (rollMode) {
            case "blindroll":
                chatData.blind = true;
            case "gmroll":
                chatData.whisper = [game.users.find((u) => u.isGM)?.id];
                break;
            case "selfroll":
                chatData.whisper = [game.userId];
                break;
        }
    }

    /**
     *
     * @param {string} compendiumName
     * @param {string} entityName
     *
     * @returns {Item}
     */
    static async findInCompendiumByName<T extends foundry.documents.collections.CompendiumCollection.DocumentName>(
        compendiumName: T | foundry.documents.collections.CompendiumCollection<T>,
        entityName: string,
    ): Promise<Item | undefined> {
        const myPack = await getCompendiumCollection(compendiumName);
        const compendium = myPack;
        if (compendium) {
            const entry = compendium.index.getName(entityName);
            if (entry) return compendium.getDocument(entry._id) as Promise<Item>;
        } else if (game.collections.has(compendium)) {
            return game.collections.get(compendium)?.getName(entityName) as unknown as Promise<Item>;
        }
    }

    static async findInCompendiumById<
        T extends
            foundry.documents.collections.CompendiumCollection.DocumentName = foundry.documents.collections.CompendiumCollection.DocumentName,
    >(compendiumName: string, entityId: string): Promise<foundry.abstract.Document.StoredForName<T>> {
        const myPack = await getCompendiumCollection(compendiumName);
        return myPack?.getDocument(entityId) as Promise<foundry.abstract.Document.StoredForName<T>>;
    }

    static separateIdComendiumName(stringWithComendium: string) {
        const split = stringWithComendium.split(".");
        const nameOrId = split.pop()!.trim();
        const compendiumName = split.join(".").trim();
        return {
            nameOrId: nameOrId,
            compendiumName: compendiumName,
        };
    }

    /**
     *
     * @param {TableResult} result reference to item
     * @returns {object|boolean} item from compendium
     */
    static async getItemFromCompendium(result: TableResult) {
        let nameEntry =
            result.getFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.GENERIC_RESULT_ORIGINAL_NAME) ??
            result.html ??
            result.description;
        return BRTUtils.findInCompendiumByName(result.collection!, nameEntry);
    }

    /**
     *
     * @param {object} compendium reference to compendium to roll
     * @returns {object} item from compendium
     */
    static async getRandomItemFromCompendium<T extends foundry.documents.collections.CompendiumCollection.DocumentName>(
        compendium: foundry.documents.collections.CompendiumCollection<T>,
    ) {
        const myPack = await getCompendiumCollection(compendium);
        const pack = myPack;
        if (!pack) {
            return;
        }
        const size = pack.index.size;
        if (size === 0) {
            Logger.warn(`Compendium ${pack.title} is empty.`, true);
            return;
        }
        const item = randomItem(pack.index.contents);
        return pack.getDocument(item._id);
    }

    static getIconByEntityType(entityType: string) {
        const iconMap = {
            RollTable: "fa-th-list",
            Actor: "fa-user",
            Item: "fa-suitcase",
            JournalEntry: "fa-book-open",
            Playlist: "fa-music",
            Scene: "fa-map",
            Macro: "fa-terminal",
        } as const;
        return iconMap[entityType as keyof typeof iconMap] ?? "";
    }

    /**
     * Update and process options for table rolling
     */
    static async updateOptions(
        tableEntity: RollTable,
        options: TableRollOptions.Options = {},
    ): Promise<TableRollOptions.TableRollOptionsObject> {
        return new TableRollOptions(tableEntity, options).toAsyncJSON();
    }

    static retrieveBRTType(
        tableEntity: RollTable,
        rollAsTableType: BRT.Type | null | undefined = null,
        returnFlag = false,
    ): BRT.Type | null {
        let brtTypeToCheck: BRT.Type | null =
            rollAsTableType || tableEntity.getFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.TABLE_TYPE_KEY);
        if (returnFlag) {
            return brtTypeToCheck as BRT.Type | null;
        }
        if (brtTypeToCheck && (!CONSTANTS.TYPES.includes(brtTypeToCheck) || brtTypeToCheck === "none")) {
            brtTypeToCheck = null;
        }
        return brtTypeToCheck;
    }

    static retrieveBRTRollAmount(tableEntity: RollTable & { quantity?: string }, rollAmount: string | null = null) {
        let brtRollAmountToCheck =
            rollAmount || tableEntity.getFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.GENERIC_AMOUNT_KEY);
        if (!brtRollAmountToCheck && tableEntity.quantity) {
            brtRollAmountToCheck = tableEntity.quantity;
        }
        return brtRollAmountToCheck;
    }
}
