<script lang="ts">
    import type { Snippet } from "svelte";
    import type { HTMLSelectAttributes } from "svelte/elements";

    type Props = { items: unknown[]; maxSize?: number; children: Snippet } & HTMLSelectAttributes;

    let { items, maxSize = 5, children, ...attrs }: Props = $props();

    let size = $derived(Math.min(maxSize, items.length));
</script>

<select multiple {...attrs} {size} >{@render children()}</select>

<style>
select {
    height: unset;
}
</style>
