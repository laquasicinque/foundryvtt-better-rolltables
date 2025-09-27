<script lang="ts">
    import { getContext } from "svelte";
    import SheetTabs from "../../components/SheetTabs.svelte";
    import type { AnyFunction } from "../../types";
    import FormGroup from "../../components/FormGroup.svelte";
    import { preventDefault } from "svelte/legacy";

    type Props = {
        table: foundry.documents.collections.RollTables.Implementation;
        sheet: foundry.applications.api.ApplicationV2 & { mode: "view" | "edit" };
    };

    let { table, sheet }: Props = $props();

    const { pubs, subs } = getContext<{
        subs: <Fn extends AnyFunction>(fn: Fn) => Fn;
        /**
         * triggers/publishes version changes
         */
        pubs: <Fn extends AnyFunction>(fn: Fn) => Fn;
    }>("pubsub");

    const toggleEdit = pubs(async (e) => {
        e.preventDefault();
        sheet.mode = sheet.mode === "view" ? "edit" : "view";
    });

    let results = $derived.by(
        subs(() =>
            [...table.results].map((result) => ({
                id: result.id,
                result,
            })),
        ),
    );

    const openResultSheet = pubs(async (result) => {
        await sheet.submit();
        await result.sheet.render({ force: true });
    });

    const toggleResult = pubs(async (result: any) => {
        await result.update({ drawn: !result.drawn });
    });

    const deleteResult = pubs(async (result: any) => {
        await result.delete();
    });

    let temp = $state({
        "brt-source-value": "",
        "loot-amount-key": undefined,
        "brt-hidden-table": false,
        "brt-show-hidden-result-on-chat": false,
        "brt-distinct-result": false,
        "brt-distinct-result-keep-rolling": false,
        "brt-use-percentage": false,
    });
</script>

<header class="sheet-header img-name" data-application-part="header">
    <img src="icons/svg/d20-grey.svg" data-action="editImage" data-edit="img" alt="Image Path" />
    <input type="text" name="name" value={table.name} placeholder="Name" aria-label="Name" />
    <button data-action="changeMode" onclick={toggleEdit}>
        <i class="fa-solid fa-eye" inert></i>
        <span>View</span>
    </button>
</header>
<SheetTabs
    tabs={[
        { icon: "fa-solid fa-table-rows", label: "Results", name: "results" },
        { icon: "fa-solid fa-memo-pad", label: "Summary", name: "summary" },
        { icon: "fa-solid fa-poo-storm", label: "Better Rolls", name: "betterrolls" },
    ]}
>
    {#snippet tab_results({ active })}
        <section class={["tab", { active }]}>
            <table class="flexcol" data-results>
                <thead>
                    <tr class="flexrow">
                        <th class="image flexrow">
                            <button
                                class="inline-control icon fa-solid fa-plus"
                                data-action="createResult"
                                data-tooltip
                                aria-label="Add New Result"
                            ></button>
                        </th>
                        <th class="details flexrow">Details</th>
                        <th class="weight flexrow">Weight</th>
                        <th class="range flexrow">Range</th>
                        <th class="controls flexrow">
                            <button
                                class="inline-control icon fa-solid fa-scale-balanced"
                                data-action="normalizeResults"
                                data-tooltip
                                aria-label="Normalize Result Ranges"
                            ></button>
                        </th>
                    </tr>
                </thead>
                <tbody class="scrollable">
                    {#each results as { result }, index (result.id)}
                        <tr class="flexrow" data-result-id={result.id}>
                            <td class="image flexrow">
                                <input type="hidden" name={`results.${index}._id`} value={result.id} />
                                <img
                                    src={result.img}
                                    data-action="editImage"
                                    data-edit={`results.${index}.img`}
                                    alt="Result Icon"
                                    loading="lazy"
                                />
                            </td>

                            <td class="details">
                                <div class="description">
                                    {@html result.description}
                                </div>
                            </td>

                            <td class="weight flexrow">
                                <input
                                    type="number"
                                    name={`results.${index}.weight`}
                                    value={result.weight}
                                    placeholder="1"
                                />
                            </td>

                            <td class="range flexrow">
                                <input
                                    type="number"
                                    name={`results.${index}.range.0`}
                                    value={result.range[0]}
                                    placeholder="L"
                                />
                                <span class="dash">–</span>
                                <input
                                    type="number"
                                    name={`results.${index}.range.1`}
                                    value={result.range[1]}
                                    placeholder="H"
                                />
                            </td>

                            <td class="controls flexrow">
                                <button
                                    class="inline-control icon fa-solid fa-file-pen"
                                    data-tooltip
                                    aria-label="Open Result Config"
                                    onclick={preventDefault(() => openResultSheet(result))}
                                ></button>
                                <button
                                    class={["inline-control icon fa-solid", `fa-lock${result.drawn ? "" : "-open"}`]}
                                    data-tooltip
                                    aria-label="Toggle Drawn Status"
                                    onclick={preventDefault(() => toggleResult(result))}
                                ></button>
                                <button
                                    class="inline-control icon fa-solid fa-trash"
                                    data-action="deleteResult"
                                    data-tooltip
                                    aria-label="Delete Result"
                                    onclick={preventDefault(() => deleteResult(result))}
                                ></button>
                            </td>
                        </tr>
                    {/each}
                </tbody>
            </table>
        </section>
    {/snippet}
    {#snippet tab_summary({ active })}
        <section class={["tab", { active }]} data-tab="summary">
            <FormGroup label="Table Description" stacked>
                <prose-mirror name="description" value={table.description}></prose-mirror>
            </FormGroup>
            <FormGroup label="Roll Formula">
                <input
                    type="text"
                    name="formula"
                    value={table.formula}
                    placeholder={`1d${results.length || 1}`}
                    id="RollTableSheet-RollTable-4XKhUxTRpG2FRVAg-formula"
                />
            </FormGroup>

            <FormGroup label="Draw with Replacement">
                <input type="checkbox" name="replacement" checked />
            </FormGroup>

            <FormGroup label="Display Roll Formula to Chat">
                <input type="checkbox" name="displayRoll" checked />
            </FormGroup>
        </section>
    {/snippet}
    {#snippet tab_betterrolls({ active })}
        <section
            class={["tab", { active }]}
            data-group="sheet"
            data-tab="better-rolls"
            data-application-part="betterrolls"
        >
            <FormGroup label="Source Reference" hint="This is used for third party modules">
                <input
                    type="text"
                    data-path="flags.better-rolltables.brt-source-value"
                    bind:value={temp["brt-source-value"]}
                    placeholder="wolf"
                />
            </FormGroup>
            <FormGroup label="Number of rolls" hint={`Roll the table more times in a single "table roll".`}>
                <input
                    type="number"
                    data-path="flags.better-rolltables.loot-amount-key"
                    placeholder="1"
                    bind:value={temp["loot-amount-key"]}
                />
            </FormGroup>
            <fieldset>
                <legend>Visibility</legend>
                <FormGroup
                    stacked
                    inline
                    label="Hidden Roll"
                    hint="If checked the results drawn from this table are only visible to GMs"
                >
                    <input
                        type="checkbox"
                        data-path="flags.better-rolltables.brt-hidden-table"
                        bind:checked={temp["brt-hidden-table"]}
                    />
                </FormGroup>
                <FormGroup
                    stacked
                    inline
                    label="Display as Unknown to Players"
                    hint="When rolled items will be displayed as unknown"
                    disabled={!temp["brt-hidden-table"]}
                >
                    <input
                        type="checkbox"
                        data-path="flags.better-rolltables.brt-show-hidden-result-on-chat"
                        bind:checked={temp["brt-show-hidden-result-on-chat"]}
                        disabled={!temp["brt-hidden-table"]}
                    />
                </FormGroup>
            </fieldset>

            <fieldset>
                <legend>Results</legend>
                <FormGroup
                    stacked
                    inline
                    label="Distinct Results"
                    hint="When getting multiple results, ensure distinct results"
                >
                    <input
                        type="checkbox"
                        data-path="flags.better-rolltables.brt-distinct-result"
                        bind:checked={temp["brt-distinct-result"]}
                    />
                </FormGroup>
                <FormGroup
                    stacked
                    inline
                    disabled={!temp["brt-distinct-result"]}
                    label="Continue rolling after distinct results depleted"
                    hint="Allow for results to no longer be distinct if no other options are available"
                >
                    <input
                        type="checkbox"
                        data-path="flags.better-rolltables.brt-distinct-result-keep-rolling"
                        bind:checked={temp["brt-distinct-result-keep-rolling"]}
                    />
                </FormGroup>
            </fieldset>

            <FormGroup
                stacked
                inline
                label="Use percentage instead of range behaviour."
                hint="Allow for results to no longer be distinct if no other options are available"
            >
                <input
                    type="checkbox"
                    data-path="flags.better-rolltables.brt-use-percentage"
                    bind:checked={temp["brt-use-percentage"]}
                />
            </FormGroup>
        </section>
    {/snippet}
</SheetTabs>
