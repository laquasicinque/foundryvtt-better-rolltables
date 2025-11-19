<script lang="ts">
    import { preventDefault } from "svelte/legacy";
    import ApplicationForm from "../../../components/ApplicationForm.svelte";
    import FormGroup from "../../../components/FormGroup.svelte";
    import Multiselect from "../../../components/Multiselect.svelte";
    import FormButtons from "../../../components/FormButtons.svelte";

    type Props = {
        allCompendiums: foundry.documents.collections.CompendiumCollection.Any[];
        spellLevels: string[];
        itemTypes: string[];
        itemRarities: string[];
    };

    let { allCompendiums, spellLevels, itemRarities, itemTypes }: Props = $props();

    let show = $state({
        spellLvls: false,
        itemTypes: false,
        itemRarities: false,
    });

    type NameFilter = { needle: string; exclude: boolean };
    type CustomFilter = { path: string; requirements: string; expandedReqs: boolean };

    let nameFilters: NameFilter[] = $state([]);
    let customFilters: CustomFilter[] = $state([]);

    const createNameFilter = (e: MouseEvent) => {
        e.preventDefault();
        nameFilters.push({
            exclude: false,
            needle: "",
        });
    };

    const deleteNameFilter = (nameFilter: NameFilter) => {
        nameFilters = nameFilters.filter((x) => x !== nameFilter);
    };

    const createCustomFilters = (e: MouseEvent) => {
        e.preventDefault();
        customFilters.push({
            path: "",
            requirements: "",
            expandedReqs: false,
        });
    };
    const deleteCustomFilters = (customFilter: CustomFilter) => {
        customFilters = customFilters.filter((x) => x !== customFilter);
    };

    const capitalize = (str: string) => str[0].toLocaleUpperCase() + str.slice(1);
</script>

<ApplicationForm>
    <!-- This is just for FormExtended stuff-->
    <input type="hidden" data-dtype="JSON" value="[]" name="customFilters" />
    <input type="hidden" data-dtype="JSON" value="[]" name="nameFilters" />
    <FormGroup label="Compendium">
        <select name="compendium">
            {#each allCompendiums as { metadata } (metadata.id)}
                <option value={metadata.id}>{metadata.label}</option>
            {/each}
        </select>
    </FormGroup>

    <fieldset>
        <legend>Item Type Filters</legend>
        <FormGroup label="Enabled" inline slim>
            <input type="checkbox" name="itemTypeEnabled" bind:checked={show.itemTypes} />
        </FormGroup>
        <Multiselect items={itemTypes} hidden={!show.itemTypes} name="itemTypes">
            {#each itemTypes as itemType}
                <option value={itemType}>{capitalize(itemType)}</option>
            {/each}
        </Multiselect>
    </fieldset>

    <fieldset>
        <legend>Spell Level Filters</legend>
        <FormGroup label="Enabled" inline slim>
            <input type="checkbox" name="spellLvlEnabled" bind:checked={show.spellLvls} />
        </FormGroup>
        <Multiselect items={spellLevels} hidden={!show.spellLvls} name="spellLvls">
            {#each spellLevels as spellLevel, i}
                <option value={i}>{capitalize(spellLevel)}</option>
            {/each}
        </Multiselect>
    </fieldset>

    <fieldset>
        <legend>Rarity Filters</legend>
        <FormGroup label="Enabled" inline slim>
            <input type="checkbox" bind:checked={show.itemRarities} name="rarityEnabled" />
        </FormGroup>
        <Multiselect items={itemRarities} hidden={!show.itemRarities} name="rarities">
            {#each itemRarities as itemRarity, i}
                <option value={itemRarity}>{capitalize(itemRarity)}</option>
            {/each}
        </Multiselect>
    </fieldset>
    <fieldset>
        <legend>
            Name Filters
            <button type="button" onclick={createNameFilter}><i class="fas fa-plus"></i></button>
        </legend>

        {#each nameFilters as nameFilter, i}
            <section>
                <FormGroup label="Name Contains" class="flex">
                    <input
                        type="text"
                        placeholder="arrow"
                        bind:value={nameFilter.needle}
                        name={`nameFilters.${i}.needle`}
                    />
                </FormGroup>
                <FormGroup label="Exclude" slim>
                    <input type="checkbox" bind:checked={nameFilter.exclude} name={`nameFilters.${i}.exclude`} />
                </FormGroup>
                <button onclick={() => deleteNameFilter(nameFilter)}><i class="fas fa-trash"></i></button>
            </section>
        {/each}
    </fieldset>

    <fieldset>
        <legend>
            Custom Filters
            <button type="button" onclick={createCustomFilters}><i class="fas fa-plus"></i></button>
        </legend>
        {#each customFilters as customFilter, i}
            {#if i !== 0}<hr />{/if}
            <div class="form-row">
                <FormGroup class="flex" label="Path">
                    <input
                        type="text"
                        placeholder="system.baseItem"
                        bind:value={customFilter.path}
                        name={`customFilters.${i}.path`}
                    />
                </FormGroup>
                <button type="button" onclick={() => deleteCustomFilters(customFilter)}>
                    <i class="fas fa-trash"></i>
                </button>
            </div>
            <div class="form-row">
                <FormGroup class="flex" label="Requirements (Comma Separated)">
                    {#if customFilter.expandedReqs}
                        <textarea
                            placeholder="battleaxe, longbow"
                            bind:value={customFilter.requirements}
                            name={`customFilters.${i}.requirements`}
                        ></textarea>
                    {:else}
                        <input
                            type="text"
                            placeholder="battleaxe, longbow"
                            bind:value={customFilter.requirements}
                            name={`customFilters.${i}.requirements`}
                        />
                    {/if}
                </FormGroup>
                <button
                    type="button"
                    onclick={preventDefault(() => (customFilter.expandedReqs = !customFilter.expandedReqs))}
                >
                    <i
                        class={[
                            "fas",
                            {
                                "fa-up-right-and-down-left-from-center": !customFilter.expandedReqs,
                                "fa-down-left-and-up-right-to-center": customFilter.expandedReqs,
                            },
                        ]}
                    ></i>
                </button>
            </div>
        {/each}
    </fieldset>
</ApplicationForm>

<style>
    legend {
        display: flex;
        align-items: center;
        gap: 8px;
    }
    fieldset {
        gap: 8px;
    }

    section :global(.flex) {
        flex: 1;
    }

    section {
        display: flex;
        align-items: center;
        gap: 8px;
    }
</style>
