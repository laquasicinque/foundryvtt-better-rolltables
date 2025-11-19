<script lang="ts" module>
export type ProseMirrorEvent = Event & { target: ProseMirrorEl };
</script>
<script lang="ts">
    import { SvelteMap } from "svelte/reactivity";
    import type { AnyFunction, KeyVals } from "../types";
    import { getOrInsertComputed } from "../scripts/lib/getOrInsert";

    type ProseMirrorEl = foundry.applications.elements.HTMLProseMirrorElement & {
        addEventListener: (_: "save" | "change" | "close", ev: ProseMirrorEventHandler) => void;
    };
    type ProseMirrorEventHandler = (ev: ProseMirrorEvent) => void;

    type Props = {
        open?: boolean;
        children?: string;
        toggled?: string;
        value?: string;
        target: string
        editable?: boolean
        owner?: boolean
        collaborate?: boolean;
        compact?: boolean;
        onSave?: ProseMirrorEventHandler;
        onChange?: ProseMirrorEventHandler;
        onClose?: ProseMirrorEventHandler;
    };

    let { children, onSave, onChange, onClose, ...rest }: Props = $props();

    let el: ProseMirrorEl;

    let eventCache = new SvelteMap<"save" | "change" | "close", SvelteMap<ProseMirrorEl, AnyFunction>>();

    function bindSave(node: typeof el) {
        el = node;
    }

    $effect(() => {
        // this also triggers reactivity fortunately
        const events = {
            save: onSave,
            change: onChange,
            close: onClose,
        };

        if (el) {
            // Try to avoid adding multiple of the same handler
            for (const [event, handler] of Object.entries(events) as KeyVals<typeof events>[]) {
                const elementsEventsMap = getOrInsertComputed(eventCache, event, () => new SvelteMap());
                const oldHandler = elementsEventsMap.get(el);
                if (oldHandler !== handler) {
                    if (oldHandler) el.removeEventListener(event, oldHandler);
                    if (handler) el.addEventListener(event, handler);
                }
            }
        }
    });
</script>

<prose-mirror bind:this={el} use:bindSave {...rest}>{children} </prose-mirror>
