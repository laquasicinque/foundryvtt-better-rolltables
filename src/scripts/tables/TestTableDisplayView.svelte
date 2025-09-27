<script lang="ts">
    import { getContext } from "svelte";
    import type { AnyFunction } from "../../types";
    import { preventDefault } from "svelte/legacy";

    type Props = {
        table: foundry.documents.collections.RollTables.Implementation;
        sheet: foundry.applications.api.ApplicationV2 & { mode: "view" | "edit" };
    };

    let { table, sheet: sheetRaw }: Props = $props();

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

    const toggleResult = pubs(async (result: any) => {
        await result.update({ drawn: !result.drawn });
    });

    const drawResult = pubs(async (result: any) => {
        await table.draw({ results: [result] });
    });

    let results = $derived.by(
        subs(() =>
            [...table.results].map((result) => ({
                id: result.id,
                result,
            })),
        ),
    );

    let formula = $derived.by(subs(() => table.formula || `1d${table.results.size || 20}`));

</script>

<header class="sheet-header flexrow">
    <img src={table.img} alt="Image Path" />
    <h1>{table.name} BRT</h1>
    <h4>{formula}</h4>
    <button data-action="changeMode" type="button" onclick={toggleEdit}>
        <i class="fa-solid fa-pen" inert></i>
        <span>Edit</span>
    </button>
</header>
<p>{@html table.description}</p>
<table class="flexcol" data-results>
    <thead>
        <tr class="flexrow">
            <th class="image flexrow"></th>
            <th class="range flexrow">Range</th>
            <th class="details flexrow">Details</th>
            <th class="controls flexrow"></th>
        </tr>
    </thead>
    <tbody class="scrollable">
        {#each results as { result }, index (result.id)}
            <tr class={["flexrow", { drawn: result.drawn }]} data-result-id={result.id}>
                <td class="image">
                    <img src={result.img?.trim() || "icons/svg/d20-grey.svg"} alt="Result Icon" loading="lazy" />
                </td>
                <td class="range">{index + 1}</td>
                <td class="details">{@html result.description}</td>
                <td class="controls flexrow">
                    <button
                        type="button"
                        class={["inline-control icon fa-solid", `fa-lock${result.drawn ? "" : "-open"}`]}
                        data-action="lockResult"
                        aria-label="Toggle Drawn Status"
                        data-tooltip
                        onclick={preventDefault(() => toggleResult(result))}
                    ></button>
                    <button
                        type="button"
                        class="inline-control icon fa-solid fa-up-from-bracket"
                        data-action="drawSpecificResult"
                        aria-label="Draw This Result"
                        onclick={preventDefault(() => drawResult(result))}
                        data-tooltip
                    ></button>
                </td>
            </tr>
        {/each}
    </tbody>
</table>
