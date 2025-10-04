export {};

interface RequiredModules {
    "better-rolltables": true;
    "autocomplete-inline-properties": true;
    "better-rolltables": true;
    socketlib: true;
    "item-piles": true;
}

declare module "fvtt-types/configuration" {
    namespace Hooks {
        interface HookConfig {
            "socketlib.ready": () => void;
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
        "better-rolltables.show-reroll-button": boolean;
        "better-rolltables.show-warning-before-reroll": boolean;
        "better-rolltables.show-open-buttons": boolean;
        "better-rolltables.roll-table-from-journal": boolean;
        "better-rolltables.use-tags": boolean;
        "better-rolltables.tag-defaults": {};
        "better-rolltables.forceNormalizeIfNoResultAreDrawn": boolean;
        "better-rolltables.headerActorListLabel": boolean;
        "better-rolltables.debug": boolean;
    }

    interface FlagConfig {
        RollTable: {
            "better-rolltables": {
                // TODO
                // "brt-result-custom-price": unknown,
                // "brt-result-original-price": unknown,
                "brt-dc-value": unknown;
                "brt-distinct-result-keep-rolling": unknown;
                "brt-distinct-result": unknown;
                "brt-hidden-table": unknown;
                "brt-percentage-high-value": unknown;
                "brt-percentage-low-value": unknown;
                "brt-result-custom-icon": unknown;
                "brt-result-custom-name": unknown;
                "brt-result-custom-quantity": unknown;
                "brt-result-dynamic-dc-value": unknown;
                "brt-result-journal-page-uuid": unknown;
                "brt-result-original-icon": unknown;
                "brt-result-original-name": unknown;
                "brt-result-original-quantity": unknown;
                "brt-result-uuid": unknown;
                "brt-show-hidden-result-on-chat": unknown;
                "brt-skill-value": unknown;
                "brt-source-value": unknown;
                "brt-use-dynamic-dc": unknown;
                "brt-use-percentage": unknown;
                "loot-actor-name": string;
                "loot-amount-key": string;
                "loot.currency": unknown;
                "loot.shared": unknown;
                "table-currency-string": string;
                "table-type": string;
                better: unknown;
                harvest: unknown;
                loot: unknown;

                // /** @deprecated used on the old html view */
                // "brt-result-formula": unknown,
                /** @deprecated it should be replaced in favor of GENERIC_RESULT_CUSTOM_QUANTITY */
                "brt-result-formula.formula": unknown;
            };
        };
    }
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
            "better-rolltables": {};
        };
    }
}
