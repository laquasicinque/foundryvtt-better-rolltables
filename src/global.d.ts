export {};

interface ModuleConfig {
    "better-rolltables": {
        api: any;
    };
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
                loot: unknown;
                better: unknown;
                "loot.currency": unknown;
                "loot.shared": unknown;
                // saved data keys (used e.g. in the rolltableEntity.data.flags)
                "table-type": unknown;
                "loot-amount-key": unknown;
                "brt-show-hidden-result-on-chat": unknown;
                "brt-distinct-result": unknown;
                "brt-distinct-result-keep-rolling": unknown;
                "brt-use-percentage": unknown;
                "brt-source-value": unknown;

                "brt-result-uuid": unknown;
                "brt-result-custom-name": unknown;
                "brt-result-original-name": unknown;
                "brt-result-custom-icon": unknown;
                "brt-result-original-icon": unknown;
                "brt-hidden-table": unknown;
                "brt-show-hidden-result-on-chat": unknown;
                "brt-percentage-low-value": unknown;
                "brt-percentage-high-value": unknown;
                "brt-result-journal-page-uuid": unknown;

                "brt-result-custom-quantity": unknown;
                "brt-result-original-quantity": unknown;

                // TODO
                // "brt-result-custom-price": unknown,
                // "brt-result-original-price": unknown,

                "table-currency-string": unknown;
                "loot-amount-key": unknown;
                "loot-actor-name": unknown;

                harvest: unknown;
                "loot-amount-key": unknown;
                "loot-actor-name": unknown;
                "brt-use-dynamic-dc": unknown;

                "brt-dc-value": unknown;
                "brt-skill-value": unknown;
                "brt-result-dynamic-dc-value": unknown;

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
        "better-rolltables": true;
    }

    interface FlagConfig {
        Actor: {
            "better-rolltables": {
                "brt-actor-list-roll-table-list": { quantity: string; brtType: string; uuid: string }[];
                "brt-actor-list-currencies": string;
            };
        };
    }
}
