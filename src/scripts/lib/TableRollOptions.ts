import { Iter } from "it-al";
import { getRollMode, isRealNumber } from "./lib";
import { BRTBetterHelpers } from "../tables/better/brt-helper";
import { CONSTANTS } from "../constants/constants";
import type { AnyFunction } from "fvtt-types/utils";
import { BRTUtils } from "../core/utils";

export class TableRollOptions {
    #table: RollTable;
    #options: TableRollOptions.Options;

    constructor(table: RollTable, options: TableRollOptions.Options = {}) {
        this.#options = options ?? {};
        this.#table = table;
    }

    async toAsyncJSON(): Promise<TableRollOptions.TableRollOptionsObject> {
        const proto = Reflect.getPrototypeOf(this)!;
        return Object.fromEntries(
            await Promise.all(
                Iter.from(Reflect.ownKeys(proto))
                    .filter((key) => typeof Reflect.getOwnPropertyDescriptor(proto, key)?.get === "function")
                    .map(async (key) => [key, await this[key as keyof typeof this]]),
            ),
        );
    }

    get rollsAmount() {
        if (!this.#options.rollsAmount) return BRTBetterHelpers.rollsAmount(this.#table);
        let rollsAmount = this.#options.rollsAmount;
        if (isRealNumber(rollsAmount)) return rollsAmount;

        return BRTBetterHelpers.tryRoll(rollsAmount);
    }

    get dc() {
        let dc = this.#options.dc || this.#table.getFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.HARVEST_DC_VALUE_KEY);

        if (dc == null) return;
        if (isRealNumber(dc)) return dc;

        if (dc === 0) return 0;
        let dcI;
        // try catch to cover the case of a symbol being passed in
        try {
            dcI = Number(dc);
        } catch {}
        if (dcI && isRealNumber(dcI)) return dcI;
        return BRTBetterHelpers.tryRoll(dc);
    }

    get skill(): string | undefined {
        return this.#options.skill || this.#table.getFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.HARVEST_SKILL_VALUE_KEY);
    }

    get skills() {
        return this.skill?.split(",") ?? [];
    }

    get isTokenActor() {
        return this.#options.isTokenActor === true;
    }

    get stackSame() {
        return this.#options.stackSame === true;
    }

    get customRoll() {
        return (this.#options as { customRole?: string }).customRole ?? this.#options.customRoll;
    }

    get itemLimit() {
        const itemLimit = this.#options.itemLimit;
        return itemLimit && isRealNumber(itemLimit) ? Number(itemLimit) : 0;
    }

    get rollMode() {
        let rollMode = this.#options.rollMode;
        if (this.#table.getFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.HIDDEN_TABLE)) rollMode = "gmroll";
        return getRollMode(rollMode);
    }

    get distinct(): boolean | undefined {
        let distinct: boolean | undefined | null = this.#options.distinct;
        distinct = typeof distinct === "boolean" ? distinct : undefined;
        distinct ??= this.#table.getFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.GENERIC_DISTINCT_RESULT);
        return distinct;
    }

    get distinctKeepRolling() {
        let distinctKeepRolling: boolean | undefined | null = this.#options.distinctKeepRolling;
        distinctKeepRolling = typeof distinctKeepRolling === "boolean" ? distinctKeepRolling : undefined;
        distinctKeepRolling ??= this.#table.getFlag(
            CONSTANTS.MODULE_ID,
            CONSTANTS.FLAGS.GENERIC_DISTINCT_RESULT_KEEP_ROLLING,
        );
        return distinctKeepRolling;
    }

    get resetTable() {
        return this.#options.resetTable ?? true;
    }

    get normalizeTable() {
        return this.#options.normalizeTable ?? false;
    }

    get displayChat() {
        return this.#options.displayChat ?? true;
    }

    get usePercentage() {
        return (
            this.#options.usePercentage ??
            this.#table.getFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.GENERIC_USE_PERCENTAGE) ??
            false
        );
    }

    get useDynamicDc() {
        return (
            this.#options.useDynamicDc ??
            this.#table.getFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.HARVEST_USE_DYNAMIC_DC) ??
            false
        );
    }

    get recursive() {
        return this.#options.recursive ?? true;
    }

    get roll() {
        return this.#options.roll ? String(this.#options.roll) : null;
    }

    get rollAsTableType() {
        let brtTypeToCheck = BRTUtils.retrieveBRTType(this.#table, this.#options.rollAsTableType);
        if (brtTypeToCheck && !CONSTANTS.TYPES.includes(brtTypeToCheck)) return null;
        if (brtTypeToCheck === "none") return null;
        return brtTypeToCheck;
    }

    get rollAsTableTypeAllTheTables() {
        return this.#options.rollAsTableTypeAllTheTables ?? false;
    }
}

type NonFunctionKeys<T> = {
    [K in keyof T]: T[K] extends AnyFunction ? never : K;
}[keyof T];

export namespace TableRollOptions {
    export type TableRollOptionsObject = {
        [K in NonFunctionKeys<TableRollOptions>]: Awaited<TableRollOptions[K]>;
    };

    export type Options = {
        /** An optional pre-configured Roll instance which defines the dice roll to use */ roll?: Roll | string;
        /** Allow drawing recursively from inner RollTable results */
        recursive?: boolean;
        /** Whether to automatically display the results in chat */
        displayChat?: boolean;
        rollsAmount?: number;
        useDynamicDc?: boolean;
        dc?: number;
        usePercentage?: boolean;
        skill?: string;
        isTokenActor?: boolean;
        stackSame?: boolean;
        customRoll?: string;
        resetTable?: boolean;
        normalizeTable?: boolean;
        itemLimit?: number;
        rollMode?: foundry.CONST.DICE_ROLL_MODES | "r" | "pr" | "gmr" | "br" | "broll" | "sr";
        distinct?: boolean;
        distinctKeepRolling?: boolean;
        rollAsTableType?: BRT.Type;
        rollAsTableTypeAllTheTables?: boolean;
    };
}
