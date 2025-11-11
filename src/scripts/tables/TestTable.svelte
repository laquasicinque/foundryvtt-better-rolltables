<script lang="ts">
    import { getContext } from "svelte";
    import FormButtons from "../../components/FormButtons.svelte";
    import type { SvelteAppConfiguration } from "../lib/SvelteApplicationMixin.svelte";
    import { preventDefault } from "svelte/legacy";
    import { getSheetFns, triggerUpdates } from "../libs/reactiveSheet.svelte";
    import FormGroup from "../../components/FormGroup.svelte";
    import SheetTabs from "../../components/SheetTabs.svelte";
    import TestTableEditView from "./TestTableEditView.svelte";
    import TestTableDisplayView from "./TestTableDisplayView.svelte";
    import { RichResultEdit } from "../core/brt-result-editor";
    type AnyFunction = (...args: any[]) => any;

    const { data: rawData, sheet: rawSheet } = $props() as {
        data: foundry.documents.collections.RollTables.Implementation;
    };
    const { subs } = getSheetFns(rawSheet)

    let table = $derived.by(subs(() => rawData));
    let sheet = $derived.by(subs(() => rawSheet));
    let mode = $derived.by(subs(() => sheet.mode));

    let buttons = $derived.by(
        subs(() => {
            const buttons: { type: string; action?: string; icon: string; label: string, callback?: (e: MouseEvent) => void }[] = [
                {
                    type: "button",
                    action: "resetResults",
                    icon: "fa-solid fa-arrow-rotate-left",
                    label: "TABLE.ACTIONS.ResetResults",
                },
                {
                    type: "button",
                    action: "drawResult",
                    icon: "fa-solid fa-dice-d20",
                    label: "TABLE.ACTIONS.DrawResult",
                },
                {
                    type: "button",
                    icon: 'fa-solid fa-poostorm',
                    label: 'experiement',
                    callback: (e) => {
                        RichResultEdit.open(table.results.contents[0])
                    }
                }
            ];
            if (mode === "edit") {
                buttons.unshift({
                    type: "submit",
                    icon: "fa-solid fa-floppy-disk",
                    label: "TABLE.ACTIONS.Submit",
                });
            }
            return buttons;
        }),
    );
</script>

{#if mode === "view"}
    <TestTableDisplayView {table} {sheet}></TestTableDisplayView>
{:else if mode === "edit"}
    <TestTableEditView {table} {sheet}></TestTableEditView>
{/if}

<footer class="form-footer">
    <FormButtons {buttons} />
</footer>
