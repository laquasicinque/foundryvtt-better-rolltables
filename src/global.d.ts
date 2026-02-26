export {};

interface RequiredModules {
    "better-rolltables": true;
    "autocomplete-inline-properties": true;
    "better-rolltables": true;
    socketlib: true;
    "item-piles": true;
}

declare global {
    // parseInt works fine with numbers as well but the default type only accepts strings
    declare function parseInt(value: string | number, radix?: number): number;

    // These are to make the `.include` and `.has` methods actually useful/usable
    interface Array<T> {
        includes<U>(input: T extends U ? U : T): input is T extends U ? T : never;
    }

    interface ReadonlyArray<T> {
        includes<U>(input: T extends U ? U : T): input is T extends U ? T : never;
    }

    interface Set<T> {
        has<U>(input: T extends U ? U : T): input is T extends U ? T : never;
    }
}

declare module "fvtt-types/configuration" {
    namespace Hooks {
        interface HookConfig {
            "socketlib.ready": () => void;
            "better-rolltables.preGrantRollTables": (
                target: Actor,
                rollTables: (BRT.RollTableList & { rollTable: RollTable })[],
            ) => void;
            "better-rolltables.grantRollTables": (
                target: Actor,
                rollTables: (BRT.RollTableList & { rollTable: RollTable })[],
            ) => void;
        }
    }

    interface AssumeHookRan {
        setup: never; // the type doesn't matter
        init: never; // the type doesn't matter
    }

    interface SystemConfig {}

    interface SettingConfig {
        "better-rolltables.add-roll-on-compendium-contextmenu": boolean;
        "better-rolltables.add-roll-on-rolltable-contextmenu": boolean;
        "better-rolltables.show-reroll-buttons": boolean;
        "better-rolltables.show-warning-before-reroll": boolean;
        "better-rolltables.show-open-buttons": boolean;
        "better-rolltables.roll-table-from-journal": boolean;
        "better-rolltables.use-tags": boolean;
        "better-rolltables.tag-defaults": {};
        "better-rolltables.forceNormalizeIfNoResultAreDrawn": boolean;
        "better-rolltables.headerActorListLabel": boolean;
        "better-rolltables.debug": boolean;
    }

    // interface FlagConfig {
    //     RollTable: {
    //         "better-rolltables": {
    //             // TODO
    //             // "brt-result-custom-price": unknown,
    //             // "brt-result-original-price": unknown,
    //             "brt-dc-value": unknown;
    //             "brt-distinct-result-keep-rolling": unknown;
    //             "brt-distinct-result": unknown;
    //             "brt-hidden-table": unknown;
    //             "brt-percentage-high-value": unknown;
    //             "brt-percentage-low-value": unknown;
    //             "brt-result-custom-icon": unknown;
    //             "brt-result-custom-name": unknown;
    //             "brt-result-custom-quantity": unknown;
    //             "brt-result-dynamic-dc-value": unknown;
    //             "brt-result-journal-page-uuid": unknown;
    //             "brt-result-original-icon": unknown;
    //             "brt-result-original-name": unknown;
    //             "brt-result-original-quantity": unknown;
    //             "brt-result-uuid": unknown;
    //             "brt-show-hidden-result-on-chat": unknown;
    //             "brt-skill-value": unknown;
    //             "brt-source-value": unknown;
    //             "brt-use-dynamic-dc": unknown;
    //             "brt-use-percentage": unknown;
    //             "loot-actor-name": string;
    //             "loot-amount-key": string;
    //             "loot.currency": unknown;
    //             "loot.shared": unknown;
    //             "table-currency-string": string;
    //             "table-type": string;
    //             better: unknown;
    //             harvest: unknown;
    //             loot: unknown;

    //             // /** @deprecated used on the old html view */
    //             // "brt-result-formula": unknown,
    //             /** @deprecated it should be replaced in favor of GENERIC_RESULT_CUSTOM_QUANTITY */
    //             "brt-result-formula.formula": unknown;
    //         };
    //     };
    // }
    interface RequiredModules {
        "better-rolltables": true;
        "autocomplete-inline-properties": true;
        socketlib: true;
        "item-piles": true;
    }

    interface ModuleConfig {
        "better-rolltables": {
            api: any;
            libsocket: Socketlib.SocketlibSocket;
        };
    }

    interface FlagConfig {
        Actor: {
            "better-rolltables": {
                "brt-actor-list-roll-table-list": BRT.RollTableList[];
                "brt-actor-list-currencies": string;
            };
        };
        RollTable: {
            "better-rolltables": {
                "brt-dc-value": number;
                "brt-skill-value": string;
                "table-type": BRT.Type;
                "brt-source-value": string;
                "loot-amount-key": string;
                "brt-hidden-table": boolean;
                "brt-distinct-result": boolean;
                "brt-distinct-result-keep-rolling": boolean;
                "brt-use-percentage": boolean;
                "brt-use-dynamic-dc": boolean;
                "table-currency-string": string;
                "loot-actor-name": string;
            };
        };
        ChatMessage: {
            "better-rolltables": {};
        };
        TableResult: {
            "better-rolltables": {
                "brt-result-uuid": string;
                "brt-result-original-name": string;
                "brt-result-custom-name": string;
                "brt-result-original-icon": string;
                "brt-result-custom-icon": string;
                "brt-result-original-quantity": string;
                "brt-result-custom-quantity": string;
                "brt-result-formula.formula": string;
                "brt-result-dynamic-dc-value": string;
                "brt-dc-value": number;
                "brt-skill-value": string;
                "brt-percentage-low-value": number;
                "brt-percentage-high-value": number;
                "brt-hidden-table": boolean;
            };
        };
    }
}
