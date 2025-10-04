<script lang="ts">
    import { getContext } from "svelte";
    import FormButtons from "../../components/FormButtons.svelte";
    import type { SvelteAppConfiguration } from "../lib/SvelteApplicationMixin.svelte";
    import { preventDefault } from "svelte/legacy";
    import { triggerUpdates } from "../libs/reactiveSheet.svelte";
    import FormGroup from "../../components/FormGroup.svelte";
    import SheetTabs from "../../components/SheetTabs.svelte";
    import TestTableEditView from "./TestTableEditView.svelte";
    import TestTableDisplayView from "./TestTableDisplayView.svelte";
    type AnyFunction = (...args: any[]) => any;

    const { data: rawData, sheet: rawSheet } = $props() as {
        data: foundry.documents.collections.RollTables.Implementation;
    };
    const { pubs, subs } = getContext<{
        subs: <Fn extends AnyFunction>(fn: Fn) => Fn;
        /**
         * triggers/publishes version changes
         */
        pubs: <Fn extends AnyFunction>(fn: Fn) => Fn;
    }>("pubsub");

    let table = $derived.by(subs(() => rawData));
    let sheet = $derived.by(subs(() => rawSheet));
    let mode = $derived.by(subs(() => sheet.mode));

    let buttons = $derived.by(
        subs(() => {
            const buttons: { type: string; action?: string; icon: string; label: string }[] = [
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
