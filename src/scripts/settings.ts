import { CONSTANTS } from "./constants/constants";
import { Iter } from "it-al";
import SETTINGS from "./constants/settings";
// import { BetterRolltableSettingsConfig } from "./core/settingsConfig";
import Logger from "./lib/Logger";
import type { Prettify } from "../types";
// import { SYSTEMS } from "./systems";

export const WORLD = "world";
export const GROUP_DEFAULT = "defaults";
export const GROUP_UI = "UI";
export const GROUP_LOOT = "Loot";
export const GROUP_HARVEST = "Harvest";
export const GROUP_TAGS = "Tags";

// /**
//  * Register the game settings during InitHook required by contextmenues
//  */
// function _registerSettingsDuringInit() {
//   game.settings.register(CONSTANTS.MODULE_ID, CONSTANTS.ADD_ROLL_IN_COMPENDIUM_CONTEXTMENU, {
//     name: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.AddRollInCompediumContextMenu.Title`),
//     hint: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.AddRollInCompediumContextMenu.Description`),
//     scope: WORLD,
//     group: GROUP_UI,
//     config: false,
//     default: false,
//     type: Boolean,
//   });
//   game.settings.register(CONSTANTS.MODULE_ID, CONSTANTS.ADD_ROLL_IN_ROLLTABLE_CONTEXTMENU, {
//     name: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.AddRollInRolltableContextMenu.Title`),
//     hint: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.AddRollInRolltableContextMenu.Description`),
//     scope: WORLD,
//     group: GROUP_UI,
//     config: false,
//     default: false,
//     type: Boolean,
//   });
// }

type KeyFor<K extends ClientSettings.Namespace> = ClientSettings.KeyFor<K>;

export const settings = new Proxy(
    {
        safeSet(k: KeyFor<"better-rolltables">, v: unknown, options?: ClientSettings.SetOptions<undefined>) {
            return game.settings.set(
                CONSTANTS.MODULE_ID,
                k,
                v as ClientSettings.SettingCreateData<"better-rolltables", KeyFor<"better-rolltables">>,
                options,
            );
        },
    },
    {
        get(target, p, receiver) {
            if (p === "safeSet") return Reflect.get(target, p, receiver);
            return game.settings.get(CONSTANTS.MODULE_ID, p as KeyFor<"better-rolltables">);
        },
        set(target, p, newValue, receiver) {
            game.settings.set(CONSTANTS.MODULE_ID, p as KeyFor<"better-rolltables">, newValue);
            return true;
        },
        ownKeys(target) {
            return Iter.from(game.settings.settings)
                .filter(([key]) => key.startsWith(CONSTANTS.MODULE_ID))
                .pluck(0)
                .map((key) => key.slice(CONSTANTS.MODULE_ID.length + 1))
                .toArray();
        },
        has(target, p) {
            return game.settings.settings.has(`${CONSTANTS.MODULE_ID}.${p as KeyFor<"better-rolltables">}`);
        },
    },
) as unknown as Prettify<
    {
        [K in Extract<keyof SettingConfig, `better-rolltables.${string}`> as K extends `better-rolltables.${infer M}`
            ? M
            : never]: SettingConfig[K];
    } & {
        safeSet(k: KeyFor<"better-rolltables">, v: unknown, options?: ClientSettings.SetOptions): Promise<unknown>;
    }
>;

export function registerSettings() {
    /*
    for (let [name, data] of Object.entries(SETTINGS.GET_DEFAULT())) {
        game.settings.register(CONSTANTS.MODULE_ID, name, data);
    }

    let defaultSpellCompendium = SYSTEMS.DATA.DEFAULT_SPELL_COMPENDIUM;
    let defaultActorNpcType = SYSTEMS.DATA.DEFAULT_ACTOR_NPC_TYPE;
    let defaultLootSheet = SYSTEMS.DATA.DEFAULT_LOOT_SHEET;
    CONSTANTS.QUANTITY_PROPERTY_PATH = SYSTEMS.DATA.QUANTITY_PROPERTY_PATH;
    CONSTANTS.WEIGHT_PROPERTY_PATH = SYSTEMS.DATA.WEIGHT_PROPERTY_PATH;
    CONSTANTS.PRICE_PROPERTY_PATH = SYSTEMS.DATA.PRICE_PROPERTY_PATH;
    CONSTANTS.SPELL_LEVEL_PATH = SYSTEMS.DATA.SPELL_LEVEL_PATH;
    CONSTANTS.ITEM_LOOT_TYPE = SYSTEMS.DATA.ITEM_LOOT_TYPE;
    CONSTANTS.SCROLL_REGEX = SYSTEMS.DATA.SCROLL_REGEX;
    */

    /* RIMOSSO 2024-03-22
    game.settings.registerMenu(CONSTANTS.MODULE_ID, "helpersOptions", {
        name: Logger.i18n("User Interface Integration"),
        label: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.Module.AdvancedSettings.Title`),
        icon: "fas fa-user-cog",
        type: BetterRolltableSettingsConfig,
        restricted: true,
    });
    */

    game.settings.register(CONSTANTS.MODULE_ID, CONSTANTS.ADD_ROLL_IN_COMPENDIUM_CONTEXTMENU, {
        name: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.AddRollInCompediumContextMenu.Title`),
        hint: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.AddRollInCompediumContextMenu.Description`),
        scope: WORLD,
        group: GROUP_UI,
        config: true,
        default: false,
        type: Boolean,
    });
    game.settings.register(CONSTANTS.MODULE_ID, CONSTANTS.ADD_ROLL_IN_ROLLTABLE_CONTEXTMENU, {
        name: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.AddRollInRolltableContextMenu.Title`),
        hint: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.AddRollInRolltableContextMenu.Description`),
        scope: WORLD,
        group: GROUP_UI,
        config: true,
        default: false,
        type: Boolean,
    });

    // User Interface Integration

    // game.settings.register(CONSTANTS.MODULE_ID, CONSTANTS.USE_CONDENSED_BETTERROLL, {
    //     name: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.UseCondensedBetterRoll.Title`),
    //     hint: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.UseCondensedBetterRoll.Description`),
    //     scope: WORLD,
    //     group: GROUP_UI,
    //     config: true,
    //     default: false,
    //     type: Boolean,
    // });

    game.settings.register(CONSTANTS.MODULE_ID, CONSTANTS.SHOW_REROLL_BUTTONS, {
        name: Logger.i18n(`${CONSTANTS.MODULE_ID}.Buttons.Reroll.Title`),
        hint: Logger.i18n(`${CONSTANTS.MODULE_ID}.Buttons.Reroll.Description`),
        scope: WORLD,
        group: GROUP_UI,
        config: true,
        default: false,
        type: Boolean,
    });

    game.settings.register(CONSTANTS.MODULE_ID, CONSTANTS.SHOW_WARNING_BEFORE_REROLL, {
        name: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.ShowWarningBeforeReroll.Title`),
        hint: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.ShowWarningBeforeReroll.Description`),
        scope: WORLD,
        group: GROUP_UI,
        config: true,
        default: false,
        type: Boolean,
    });

    game.settings.register(CONSTANTS.MODULE_ID, CONSTANTS.SHOW_OPEN_BUTTONS, {
        name: Logger.i18n(`${CONSTANTS.MODULE_ID}.Buttons.Open.Title`),
        hint: Logger.i18n(`${CONSTANTS.MODULE_ID}.Buttons.Open.Description`),
        scope: WORLD,
        group: GROUP_UI,
        config: true,
        default: false,
        type: Boolean,
    });

    // TODO DEPRECATED IN FAVOR OF OTHER MODUELS ??

    game.settings.register(CONSTANTS.MODULE_ID, CONSTANTS.ROLL_TABLE_FROM_JOURNAL, {
        name: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.RollTableFromJournal.Title`),
        hint: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.RollTableFromJournal.Description`),
        scope: WORLD,
        group: GROUP_UI,
        config: false,
        default: false,
        type: Boolean,
    });

    // TAGS

    game.settings.register(CONSTANTS.MODULE_ID, CONSTANTS.TAGS.USE, {
        name: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.Tags.Use.Title`),
        hint: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.Tags.Use.Description`),
        scope: WORLD,
        group: GROUP_TAGS,
        config: false,
        default: true,
        type: Boolean,
    });

    game.settings.register(CONSTANTS.MODULE_ID, CONSTANTS.TAGS.DEFAULTS, {
        name: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.Tags.Defaults.Title`),
        hint: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.Tags.Defaults.Description`),
        scope: WORLD,
        group: GROUP_TAGS,
        config: false,
        default: {},
        type: Object,
    });

    // Loot / Merchant specific

    // game.settings.register(CONSTANTS.MODULE_ID, CONSTANTS.SHOW_CURRENCY_SHARE_BUTTON, {
    //     name: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.ShareCurrencyButton.Title`),
    //     hint: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.ShareCurrencyButton.Description`),
    //     scope: WORLD,
    //     group: GROUP_LOOT,
    //     config: false,
    //     default: false,
    //     type: Boolean,
    // });

    // game.settings.register(CONSTANTS.MODULE_ID, CONSTANTS.ALWAYS_SHOW_GENERATED_LOOT_AS_MESSAGE, {
    //     name: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.AlwaysShowGeneratedLootAsMessage.Title`),
    //     hint: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.AlwaysShowGeneratedLootAsMessage.Description`),
    //     scope: WORLD,
    //     group: GROUP_LOOT,
    //     config: false,
    //     default: false,
    //     type: Boolean,
    // });

    // Harvest specific

    // game.settings.register(CONSTANTS.MODULE_ID, CONSTANTS.ALWAYS_SHOW_GENERATED_HARVEST_AS_MESSAGE, {
    //     name: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.AlwaysShowGeneratedHarvestAsMessage.Title`),
    //     hint: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.AlwaysShowGeneratedHarvestAsMessage.Description`),
    //     scope: WORLD,
    //     group: GROUP_HARVEST,
    //     config: false,
    //     default: false,
    //     type: Boolean,
    // });

    game.settings.register(CONSTANTS.MODULE_ID, "forceNormalizeIfNoResultAreDrawn", {
        name: `${CONSTANTS.MODULE_ID}.Settings.forceNormalizeIfNoResultAreDrawn.name`,
        hint: `${CONSTANTS.MODULE_ID}.Settings.forceNormalizeIfNoResultAreDrawn.hint`,
        scope: "world",
        config: true,
        default: false,
        type: Boolean,
    });

    game.settings.register(CONSTANTS.MODULE_ID, "headerActorListLabel", {
        name: `${CONSTANTS.MODULE_ID}.Settings.headerActorListLabel.name`,
        hint: `${CONSTANTS.MODULE_ID}.Settings.headerActorListLabel.hint`,
        scope: "world",
        config: true,
        type: Boolean,
        default: true,
    });

    // =====================================================================

    game.settings.register(CONSTANTS.MODULE_ID, "debug", {
        name: `${CONSTANTS.MODULE_ID}.Settings.debug.name`,
        hint: `${CONSTANTS.MODULE_ID}.Settings.debug.hint`,
        scope: "client",
        config: true,
        default: false,
        type: Boolean,
    });

    // ========================================================================
}

// /**
//  *
//  */
// function _registerTagsSettings() {
//   game.settings.register(CONSTANTS.MODULE_ID, CONSTANTS.TAGS.USE, {
//     name: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.Tags.Use.Title`),
//     hint: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.Tags.Use.Description`),
//     scope: WORLD,
//     group: GROUP_TAGS,
//     config: false,
//     default: true,
//     type: Boolean,
//   });

//   game.settings.register(CONSTANTS.MODULE_ID, CONSTANTS.TAGS.DEFAULTS, {
//     name: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.Tags.Defaults.Title`),
//     hint: Logger.i18n(`${CONSTANTS.MODULE_ID}.Settings.Tags.Defaults.Description`),
//     scope: WORLD,
//     group: GROUP_TAGS,
//     config: false,
//     default: {},
//     type: Object,
//   });
// }
/*
export async function applyDefaultSettings() {
    const settings = SETTINGS.GET_SYSTEM_DEFAULTS();
    for (const [name, data] of Object.entries(settings)) {
        await game.settings.set(Constants.MODULE_ID, name, data.default);
    }
    await game.settings.set(Constants.MODULE_ID, SETTINGS.SYSTEM_VERSION, SYSTEMS.DATA.VERSION);
}

export function applySystemSpecificStyles(data = false) {
    // TODO ?
}

export async function checkSystem() {
    if (!SYSTEMS.HAS_SYSTEM_SUPPORT) {
        if (game.settings.get(Constants.MODULE_ID, SETTINGS.SYSTEM_NOT_FOUND_WARNING_SHOWN)) return;

        let settingsValid = true;
        for (const [name, data] of Object.entries(SETTINGS.GET_DEFAULT())) {
            settingsValid =
                settingsValid && game.settings.get(Constants.MODULE_ID, name).length !== new data.type().length;
        }

        if (settingsValid) return;

        new Dialog({
            title: game.i18n.localize(`${Constants.MODULE_ID}.Dialog.systemfound.title`),
            content: Logger.warn(game.i18n.localize(`${Constants.MODULE_ID}.Dialog.systemfound.content`), true),
            buttons: {
                confirm: {
                    icon: '<i class="fas fa-check"></i>',
                    label: game.i18n.localize(`${Constants.MODULE_ID}.Dialog.systemfound.confirm`),
                    callback: () => {
                        applyDefaultSettings();
                    },
                },
                cancel: {
                    icon: '<i class="fas fa-times"></i>',
                    label: game.i18n.localize("No"),
                },
            },
            default: "cancel",
        }).render(true);

        return game.settings.set(Constants.MODULE_ID, SETTINGS.SYSTEM_NOT_FOUND_WARNING_SHOWN, true);
    }

    if (game.settings.get(Constants.MODULE_ID, SETTINGS.SYSTEM_FOUND) || SYSTEMS.DATA.INTEGRATION) {
        const currentVersion = game.settings.get(Constants.MODULE_ID, SETTINGS.SYSTEM_VERSION);
        const newVersion = SYSTEMS.DATA.VERSION;
        Logger.debug(`Comparing system version - Current: ${currentVersion} - New: ${newVersion}`);
        if (foundry.utils.isNewerVersion(newVersion, currentVersion)) {
            Logger.debug(`Applying system settings for ${game.system.title}`);
            await applyDefaultSettings();
        }
        return;
    }

    await game.settings.set(Constants.MODULE_ID, SETTINGS.SYSTEM_FOUND, true);

    if (game.settings.get(Constants.MODULE_ID, SETTINGS.SYSTEM_NOT_FOUND_WARNING_SHOWN)) {
        dialogWarning(game.i18n.localize(`${Constants.MODULE_ID}.Dialog.nosystemfound.content`));
    }

    return applyDefaultSettings();
}
*/
