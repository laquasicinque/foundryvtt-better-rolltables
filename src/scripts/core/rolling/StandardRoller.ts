import { Iter } from "it-al";
import type { MaybeToObjectType, ToObjectType } from "~/types.ts";
import { CONSTANTS } from "~/scripts/constants/constants.ts";
import Logger from "~/scripts/lib/Logger.ts";
import { BRTHarvestHelpers } from "~/scripts/tables/harvest/harvest-helpers.ts";
import { BRTBetterHelpers } from "~/scripts/tables/better/brt-helper.ts";
import { getFlag, setFlag } from "~/utils/flags.ts";
import { settings } from "~/scripts/settings";
import { getMinRoll, getMaxRoll } from "~/utils/dice";

export class StandardRoller {
    options: {
        roll?: Roll | undefined;
        recursive?: boolean;
        _depth?: number;
        rollAsTableType: BRT.Type;
    };

    constructor(
        private table: RollTable,
        options: { roll?: Roll | string; recursive?: boolean; _depth?: number; rollAsTableType?: BRT.Type } = {},
    ) {
        this.options = this._normalizeOptions(options);
    }

    _normalizeOptions(
        options: { roll?: Roll | string; recursive?: boolean; _depth?: number; rollAsTableType?: BRT.Type } = {},
    ) {
        return {
            roll: options.roll
                ? options.roll instanceof Roll
                    ? options.roll
                    : Roll.create(options.roll as string)
                : undefined,
            recursive: options.recursive ?? true,
            _depth: options._depth ?? 0,
            rollAsTableType: options.rollAsTableType ?? getFlag(this.table, CONSTANTS.FLAGS.TABLE_TYPE_KEY) ?? "none",
        };
    }

    async roll({
        roll,
        recursive = true,
        _depth = 0,
    }: { roll?: Roll | undefined; recursive?: boolean; _depth?: number } = {}) {
        if (_depth > 5) {
            throw new Error(`Maximum recursion depth exceeded when attempting to draw from RollTable ${this.table.id}`);
        }

        if (!this.table.formula) {
            await this.table.normalize();
        }

        let results: TableResult[] | ToObjectType<TableResult>[] = [];
        // Continue rolling until one or more results are recovered
        let iter = 0;
        while (!results.length) {
            if (iter >= 10000) {
                // START PATCH DISTINCT VALUES
                const isTableDistinct = getFlag(this.table, CONSTANTS.FLAGS.GENERIC_DISTINCT_RESULT);
                const isTableDistinctKeepRolling = getFlag(
                    this.table,
                    CONSTANTS.FLAGS.GENERIC_DISTINCT_RESULT_KEEP_ROLLING,
                );

                if (!isTableDistinct || isTableDistinctKeepRolling) {
                    Logger.error(
                        `Failed to draw an available entry from Table ${this.table.name}, maximum iteration reached`,
                        true,
                    );
                }
                // END PATCH
                // Logger.error(
                //   `Failed to draw an available entry from Table ${this.table.name}, maximum iteration reached`, true
                // );
                break;
            }
            roll = await roll.reroll();
            results = this.getResultsForRoll(roll.total);
            iter++;
        }
        return this.table.roll();
    }

    async itsFucked() {
        let results: TableResult[] | ToObjectType<TableResult>[] = [];

        // Reference the provided roll formula
        let roll = this.options.roll instanceof Roll ? this.options.roll : Roll.create(this.table.formula ?? "");

        // Ensure that at least one non-drawn result remains
        let availableResults = this.table.results.filter((r) => !r.drawn);
        if (!availableResults.length) {
            Logger.warn(game.i18n.localize("TABLE.NoAvailableResults"), true);
            return { roll, results };
        }

        const shouldUseDynamicDcOnTable = getFlag(this.table, CONSTANTS.FLAGS.HARVEST_USE_DYNAMIC_DC);

        // if we're using dynamic DC for a harvest table, we need to set the dynamic DC value for each result based on the formula
        if (shouldUseDynamicDcOnTable && this.options.rollAsTableType === CONSTANTS.TABLE_TYPE_HARVEST) {
            const availableTmp = [];
            // TODO: Does this make sense to store the resulting value as a flag value?
            for (const result of availableResults) {
                const dynamicDcFormula = getFlag(result, CONSTANTS.FLAGS.HARVEST_RESULT_DYNAMIC_DC_VALUE);
                if (dynamicDcFormula) {
                    const dynamicDcValue = BRTHarvestHelpers.prepareValueDynamicDcSync(dynamicDcFormula);
                    const brtAvailable = result.toObject();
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

        // Ensure that results are available within tminihe minimum/maximum range
        /// reroll returns a new instance so doesn't modify the original roll
        let minRoll = (await roll.reroll({ minimize: true })).total;
        let maxRoll = (await roll.reroll({ maximize: true })).total;
        const [lower, upper] = Iter.from(availableResults).pluck("range").unzip();

        const [min, max] = [Math.min(...lower), Math.max(...upper)];
        // if we are out of range, we may need to normalize the table
        if (min > maxRoll || max < minRoll) {
            if (settings.forceNormalizeIfNoResultAreDrawn) {
                await this.table.reset();
                await this.table.update({
                    results: this.table.results.map(({ id, range: [min, max] }) => ({
                        _id: id,
                        weight: max - (min - 1),
                    })),
                });
                await this.table.normalize();
                minRoll = getMinRoll(this.table.formula);
                maxRoll = getMaxRoll(this.table.formula);

                const availableRange = await BRTBetterHelpers.retrieveAvailableRange(this.table);
                if (availableRange[0] > maxRoll || availableRange[1] < minRoll) {
                    Logger.error(
                        "Sorry i tried everything ! No results can possibly be drawn from this table and formula.",
                        true,
                        this.table,
                    );
                    return { roll, results };
                }
            } else {
                Logger.warn("No results can possibly be drawn from this table and formula.", true, this.table);
                return { roll, results };
            }
        }
    }
}
