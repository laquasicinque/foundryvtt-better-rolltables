import { CONSTANTS } from "../constants/constants.ts";
import { BRTBetterHelpers } from "../tables/better/brt-helper.ts";
import { BRTUtils } from "./utils.ts";
import { BetterRollTable } from "./brt-table.ts";
import { isEmptyObject, isRealBoolean } from "../lib/lib.ts";
import Logger from "../lib/Logger.ts";
import ItemPilesHelpers from "../lib/item-piles-helpers.ts";

export class BetterResults {
    results: unknown[];
    currencyData: Record<string, number>;
    table: RollTable;
    tableResults: TableResult[];
    stackResults: boolean;
    rollAsTableType: BRT.Type | undefined | null;
    constructor(table: RollTable, tableResults: TableResult[], stackResults: boolean, rollAsTableType: BRT.Type) {
        this.results = [];
        this.currencyData = {}; // cp: 0, ep: 0, gp: 0, pp: 0, sp: 0 };
        this.table = table;
        this.tableResults = tableResults;
        this.stackResults = stackResults;
        this.rollAsTableType = BRTUtils.retrieveBRTType(table, rollAsTableType);
    }

    /**
     *
     * @returns {Promise<TableResult[]>}
     */
    async buildResults() {
        // START PATCH 2024-03-02
        // this.currencyData = await this._generateCurrency(currencyString);
        const currencyString = this.table.getFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.LOOT_CURRENCY_STRING_KEY);
        const currencyDataTmp = ItemPilesHelpers.retrieveCurrenciesSimpleFromString(currencyString);
        this.currencyData = isEmptyObject(currencyDataTmp) ? undefined : currencyDataTmp;
        // END PATCH 2024-03-02
        // START PATCH 2024-03-02
        /*
    for (let i = 0; i < this.tableResults?.length; i++) {
      const betterResults = await this._parseResult(this.tableResults[i]);
      // if a inner table is rolled, the result returned is undefined but the array this.tableResult is extended with the new results
      for (const r of betterResults) {
        this.results.push(r);
      }
    }
    */
        const brtTypeToCheck = BRTUtils.retrieveBRTType(this.table, this.rollAsTableType);

        for (const oldResult of this.tableResults) {
            const betterResult = await BRTBetterHelpers.updateTableResult(oldResult);

            // ====================
            // BETTER Special cases
            // =====================
            if (brtTypeToCheck === CONSTANTS.TABLE_TYPE_BETTER) {
                if (
                    betterResult.result.isText &&
                    betterResult.result.innerText?.startsWith(CONSTANTS.PRE_RESULT_TEXT_ROLL)
                ) {
                    betterResult.result.text =
                        CONSTANTS.PRE_RESULT_TEXT_ROLLED +
                        (await BRTBetterHelpers.tryRoll(
                            betterResult.result.innerText?.replaceAll(CONSTANTS.PRE_RESULT_TEXT_ROLL, "").trim(),
                        ));
                    // betterResult.result.html = betterResult.result.text;
                } else if (
                    betterResult.result.isText &&
                    betterResult.result.innerText?.startsWith(CONSTANTS.PRE_RESULT_TEXT_CURRENCY)
                ) {
                    betterResult.result.text = betterResult.result.innerText
                        ?.replaceAll(CONSTANTS.PRE_RESULT_TEXT_CURRENCY, "")
                        .trim();
                    // betterResult.result.html = betterResult.result.text;
                    const currencyDataToAddS = betterResult.result.innerText
                        ?.replaceAll(CONSTANTS.PRE_RESULT_TEXT_CURRENCY, "")
                        .trim();
                    const currencyDataToAdd =
                        ItemPilesHelpers.retrieveCurrenciesSimpleFromString(currencyDataToAddS) ?? {};
                    for (const currencyKey of Object.keys(currencyDataToAdd)) {
                        if (this.currencyData[currencyKey]) {
                            this.currencyData[currencyKey] =
                                this.currencyData[currencyKey] +
                                (await BRTBetterHelpers.tryRoll(String(currencyDataToAdd[currencyKey])));
                        } else {
                            this.currencyData[currencyKey] = await BRTBetterHelpers.tryRoll(
                                String(currencyDataToAdd[currencyKey]),
                            );
                        }
                    }
                }
            }
            // ====================
            // LOOT Special cases
            // =====================
            else if (brtTypeToCheck === CONSTANTS.TABLE_TYPE_LOOT) {
                //
                if (
                    betterResult.result.isText &&
                    betterResult.result.innerText?.startsWith(CONSTANTS.PRE_RESULT_TEXT_ROLL)
                ) {
                    betterResult.result.text =
                        CONSTANTS.PRE_RESULT_TEXT_ROLLED +
                        (await BRTBetterHelpers.tryRoll(
                            betterResult.result.innerText?.replaceAll(CONSTANTS.PRE_RESULT_TEXT_ROLL, "").trim(),
                        ));
                    // betterResult.result.html = betterResult.result.text;
                } else if (
                    betterResult.result.isText &&
                    betterResult.result.innerText?.startsWith(CONSTANTS.PRE_RESULT_TEXT_CURRENCY)
                ) {
                    betterResult.result.text = betterResult.result.innerText
                        ?.replaceAll(CONSTANTS.PRE_RESULT_TEXT_CURRENCY, "")
                        .trim();
                    // betterResult.result.html = betterResult.result.text;
                    const currencyDataToAddS = betterResult.result.innerText
                        ?.replaceAll(CONSTANTS.PRE_RESULT_TEXT_CURRENCY, "")
                        .trim();
                    const currencyDataToAdd =
                        ItemPilesHelpers.retrieveCurrenciesSimpleFromString(currencyDataToAddS) ?? {};
                    for (const currencyKey of Object.keys(currencyDataToAdd)) {
                        if (this.currencyData[currencyKey]) {
                            this.currencyData[currencyKey] =
                                this.currencyData[currencyKey] +
                                (await BRTBetterHelpers.tryRoll(String(currencyDataToAdd[currencyKey])));
                        } else {
                            this.currencyData[currencyKey] = await BRTBetterHelpers.tryRoll(
                                String(currencyDataToAdd[currencyKey]),
                            );
                        }
                    }
                } else if (betterResult.result.isText) {
                    const currencyDataToAddS = betterResult.result.text;
                    const currencyDataToAdd =
                        ItemPilesHelpers.retrieveCurrenciesSimpleFromString(currencyDataToAddS) ?? {};
                    for (const currencyKey of Object.keys(currencyDataToAdd)) {
                        if (this.currencyData[currencyKey]) {
                            this.currencyData[currencyKey] =
                                this.currencyData[currencyKey] +
                                (await BRTBetterHelpers.tryRoll(String(currencyDataToAdd[currencyKey])));
                        } else {
                            this.currencyData[currencyKey] = await BRTBetterHelpers.tryRoll(
                                String(currencyDataToAdd[currencyKey]),
                            );
                        }
                    }
                }
            }
            // ====================
            // STORY Special cases
            // =====================
            else if (brtTypeToCheck === CONSTANTS.TABLE_TYPE_STORY) {
                if (
                    betterResult.result.isText &&
                    betterResult.result.innerText?.startsWith(CONSTANTS.PRE_RESULT_TEXT_ROLL)
                ) {
                    betterResult.result.text =
                        CONSTANTS.PRE_RESULT_TEXT_ROLLED +
                        (await BRTBetterHelpers.tryRoll(
                            betterResult.result.innerText?.replaceAll(CONSTANTS.PRE_RESULT_TEXT_ROLL, "").trim(),
                        ));
                    // betterResult.result.html = betterResult.result.text;
                } else if (
                    betterResult.result.isText &&
                    betterResult.result.innerText?.startsWith(CONSTANTS.PRE_RESULT_TEXT_CURRENCY)
                ) {
                    betterResult.result.text = betterResult.result.innerText
                        ?.replaceAll(CONSTANTS.PRE_RESULT_TEXT_CURRENCY, "")
                        .trim();
                    // betterResult.result.html = betterResult.result.text;
                    const currencyDataToAddS = betterResult.result.innerText
                        ?.replaceAll(CONSTANTS.PRE_RESULT_TEXT_CURRENCY, "")
                        .trim();
                    const currencyDataToAdd =
                        ItemPilesHelpers.retrieveCurrenciesSimpleFromString(currencyDataToAddS) ?? {};
                    for (const currencyKey of Object.keys(currencyDataToAdd)) {
                        if (this.currencyData[currencyKey]) {
                            this.currencyData[currencyKey] =
                                this.currencyData[currencyKey] +
                                (await BRTBetterHelpers.tryRoll(String(currencyDataToAdd[currencyKey])));
                        } else {
                            this.currencyData[currencyKey] = await BRTBetterHelpers.tryRoll(
                                String(currencyDataToAdd[currencyKey]),
                            );
                        }
                    }
                }
            }
            // ====================
            // HARVEST Special cases
            // =====================
            else if (brtTypeToCheck === CONSTANTS.TABLE_TYPE_HARVEST) {
                if (
                    betterResult.result.isText &&
                    betterResult.result.innerText?.startsWith(CONSTANTS.PRE_RESULT_TEXT_ROLL)
                ) {
                    betterResult.result.text =
                        CONSTANTS.PRE_RESULT_TEXT_ROLLED +
                        (await BRTBetterHelpers.tryRoll(
                            betterResult.result.innerText?.replaceAll(CONSTANTS.PRE_RESULT_TEXT_ROLL, "").trim(),
                        ));
                    // betterResult.result.html = betterResult.result.text;
                } else if (
                    betterResult.result.isText &&
                    betterResult.result.innerText?.startsWith(CONSTANTS.PRE_RESULT_TEXT_CURRENCY)
                ) {
                    betterResult.result.text = betterResult.result.innerText
                        ?.replaceAll(CONSTANTS.PRE_RESULT_TEXT_CURRENCY, "")
                        .trim();
                    // betterResult.result.html = betterResult.result.text;
                    const currencyDataToAddS = betterResult.result.innerText
                        ?.replaceAll(CONSTANTS.PRE_RESULT_TEXT_CURRENCY, "")
                        .trim();
                    const currencyDataToAdd =
                        ItemPilesHelpers.retrieveCurrenciesSimpleFromString(currencyDataToAddS) ?? {};
                    for (const currencyKey of Object.keys(currencyDataToAdd)) {
                        if (this.currencyData[currencyKey]) {
                            this.currencyData[currencyKey] =
                                this.currencyData[currencyKey] +
                                (await BRTBetterHelpers.tryRoll(String(currencyDataToAdd[currencyKey])));
                        } else {
                            this.currencyData[currencyKey] = await BRTBetterHelpers.tryRoll(
                                String(currencyDataToAdd[currencyKey]),
                            );
                        }
                    }
                }
            }

            // Little trick to merge my data with the standard table result object of foundry
            delete betterResult.result.uuid;
            delete betterResult.result._id;
            const br = foundry.utils.mergeObject(oldResult, betterResult.result);
            this.results.push(br);
        }

        // Option to stack results
        if (this.stackResults) {
            this.results = ItemPilesHelpers.stackTableResults(this.results);
        }

        // END PATCH 2024-03-02
        return this.results;
    }

    getResults() {
        return this.results;
    }

    getCurrencyData() {
        return isEmptyObject(this.currencyData) ? undefined : this.currencyData;
    }
}
