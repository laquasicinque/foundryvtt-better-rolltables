import { SvelteApplicationMixin } from "../../lib/SvelteApplicationMixin.svelte";
import { getCompendiumCollection } from "../../lib/getters";
import CompendiumToRollTableDialogApp from "./CompendiumToRollTableDialog.svelte";
import type { DeepPartial, Configuration } from "../../../types";
import { Iter } from "it-al";

type AnyCompendiumCollection = foundry.documents.collections.CompendiumCollection.Any;

type AppConfig = Configuration<{
    compendiums: AnyCompendiumCollection[];
    itemTypes: Game.Model.TypeNames<foundry.abstract.Document.Type>[];
    weightPredicate?: (item: Item) => boolean | number;
}>;

type FormResult = {
    compendium: "string";
    customFilters: { path: string; requirements: string }[];
    nameFilters: { needle: string; exclude: boolean }[];
    itemTypeEnabled: boolean;
    spellLvlEnabled: boolean;
    rarityEnabled: boolean;
    itemTypes: string[];
    spellLvls: string[];
    itemRarities: string[];
};

/**
 * @href https://gist.github.com/crazycalya/0cd20cd12b1a344d21302a794cb229ff
 * @href https://gist.github.com/p4535992/3151778781055a6f68281a0bfd8da1a2
 * @href https://www.reddit.com/r/FoundryVTT/comments/11lbjln/converting_a_compendium_into_a_rollable_table/
 */
export class CompendiumToRollTableDialog extends SvelteApplicationMixin(
    foundry.applications.api.ApplicationV2<any, AppConfig, any>,
) {
    static DEFAULT_OPTIONS = {
        id: "brt-compendium-to-roll-{id}",
        svelte: {
            component: CompendiumToRollTableDialogApp,
        },
        form: {
            handler: this.#submitForm,
            closeOnSubmit: true,
        },
        window: {
            contentTag: "form",
            resizable: true,
        },
        buttons: [
            {
                action: "submit",
                label: "OK",
                type: "submit",
                icon: "fas fa-check",
                disabled: () => !game.users.current?.isGM,
            },

            {
                action: "cancel",
                icon: "<i class='fas fa-times'></i>",
                label: "Cancel",
            },
        ],
        position: {
            width: 768,
        },
    } satisfies DeepPartial<Configuration>;

    get title() {
        return "Compendium to Rolltable";
    }

    // this is purely for type helping, it's a pain but it'll have to do
    get opts() {
        return this.options as unknown as AppConfig;
    }

    get itemTypes(): Game.Model.TypeNames<foundry.abstract.Document.Type>[] {
        return this.opts.itemTypes;
    }

    get weightPredicate() {
        return this.opts.weightPredicate;
    }

    get spellLevels() {
        return Object.values(game.system.config.spellLevels) as string[];
    }

    get itemRarities() {
        return Object.values(game.system.config.itemRarity) as string[];
    }

    get compendiums() {
        return this.opts.compendiums;
    }

    caseInsensitiveIncludes(needle: string, haystack: string) {
        return haystack.toLowerCase().includes(needle.toLowerCase());
    }

    async _prepareContext() {
        return {
            allCompendiums: this.compendiums,
            spellLevels: this.spellLevels,
            itemTypes: this.opts.itemTypes,
            itemRarities: this.itemRarities,
        };
    }

    async fromCompendiumSimple(compendium: foundry.documents.collections.CompendiumCollection.Any, options = {}) {
        // Ported from Foundry's existing RollTable.fromFolder()
        const results = await compendium.index.map((e, i) => {
            return {
                text: e.name,
                type: CONST.TABLE_RESULT_TYPES.DOCUMENT,
                collection: compendium.type,
                resultId: "id" in e ? e.id : e._id,
                img: e?.thumbnail || e?.img || CONFIG.RollTable.resultIcon,
                weight: 1,
                range: [i + 1, i + 1],
                documentCollection: `${compendium.metadata.packageName}.${compendium.metadata.name}`,
                drawn: false,
            };
        });
        return await this.createCompendiumFromData(compendium.metadata.label, results, `1d${results.length}`, options);
    }

    async fromCompendium(
        compendium: foundry.documents.collections.CompendiumCollection.Any,
        customFilters: { path: string; requirements: RegExp }[],
        nameFilters: { needle: string; exclude: boolean }[],
        selectedItems: Set<string>,
        selectedSpellLevels: Set<string>,
        selectedRarities: Set<string>,
        weightPredicate?: undefined | ((item: Item) => number | boolean),
        options = {},
    ) {
        // Ported from Foundry's existing RollTable.fromFolder()
        const entries = await compendium.getDocuments();
        const collator = new Intl.Collator();

        const results = Iter.from(entries)
            .filter((entry) =>
                customFilters.every(({ path, requirements }) => {
                    const value = foundry.utils.getProperty(entry, path);

                    if (value === undefined) return false;

                    return requirements.test(String(value));
                }),
            )
            .filter((entry) =>
                nameFilters.every(
                    ({ needle, exclude }) => exclude !== this.caseInsensitiveIncludes(needle, entry.name),
                ),
            )
            .filter((entry) => !entry?.system?.rarity || selectedRarities.has(entry.system.rarity))
            .filter((entry) => selectedItems.has(entry.type))
            .filter((entry) => {
                // skip if they're not spells
                if (entry.system.type !== "spell" && entry.type !== "spell") return true;

                return selectedSpellLevels.has(entry.system.level);
            })
            .map((entry, i) => ({
                type: CONST.TABLE_RESULT_TYPES.DOCUMENT,
                name: entry.name.toUpperCase(),
                collection: compendium.type,
                resultId: entry.id,
                img: entry.thumbnail || entry.img || CONFIG.RollTable.resultIcon,
                weight: weightPredicate ? weightPredicate(item) : 1,
                range: [i + 1, i + 1],
                documentCollection: `${compendium.metadata.packageName}.${compendium.metadata.name}`,
                documentUuid: entry.uuid,
                drawn: false,
            }))
            .toArray()
            .sort((a, b) => collator.compare(a.name, b.name));

        return await this.createCompendiumFromData(compendium.metadata.label, results, `1d${results.length}`, options);
    }

    async createCompendiumFromData(
        compendiumName: string,
        results: unknown[],
        formula: string,
        options: { renderSheet?: boolean } = {},
    ) {
        options.renderSheet = options.renderSheet ?? true;
        const documents = [];
        const document = await RollTable.create(
            {
                name: compendiumName + " RollTable",
                description: `A random table created from the contents of the ${compendiumName} compendium.`,
                results: results,
                formula: formula ?? `1d${results.length}`,
            },
            options,
        );
        documents.push(document);
        return documents;
    }

    async #normalizeFormInput(result: FormResult) {
        const itemTypes = new Set(result.itemTypeEnabled ? result.itemTypes : this.itemTypes);
        const itemRarities = new Set(result.rarityEnabled ? result.itemRarities : this.itemRarities);
        const spellLevels = new Set(result.spellLvlEnabled ? result.spellLvls : this.spellLevels);
        const customFilters = Iter.from(result.customFilters)
            .map((x) => ({
                path: x.path.trim(),
                requirements: x.requirements
                    .split(",")
                    .map((x) => x.trim())
                    .filter(Boolean),
            }))
            .filter((x) => x.path && x.requirements.length)
            .map(({ path, requirements }) => ({
                path: path.trim(),
                requirements: new RegExp(requirements.map((x) => RegExp.escape(x)).join("|"), "gi"),
            }))
            .toArray();

        const nameFilters = Iter.from(result.nameFilters)
            .map((x) => ({
                needle: x.needle.trim(),
                exclude: x.exclude,
            }))
            .filter((x) => x.needle)
            .toArray();
        return {
            compendium: await getCompendiumCollection(result.compendium),
            itemTypes,
            itemRarities,
            spellLevels,
            customFilters,
            nameFilters,
        };
    }

    static async #submitForm(
        this: CompendiumToRollTableDialog,
        _event: SubmitEvent | Event,
        form: HTMLFormElement,
        formData: FormDataExtended,
    ) {
        const { customFilters, nameFilters, itemTypes, spellLevels, itemRarities, compendium } =
            await this.#normalizeFormInput(foundry.utils.expandObject(formData.object) as FormResult);

        const weightPredicate = this.weightPredicate;

        const document = await this.fromCompendium(
            compendium,
            customFilters,
            nameFilters,
            itemTypes,
            spellLevels,
            itemRarities,
            weightPredicate,
        );
        return document;
    }
}
