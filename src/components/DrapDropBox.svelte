<script lang="ts">
    import { localize } from "../utils/localize";

    type Prop = {
        onDrop: (e:DragEvent) => void
    }

    const { onDrop }: Prop = $props()

    let draggedOver = $state(false);

    const onDragOver = () => {
        draggedOver = true;
    };

    const onDragLeave = () => {
        draggedOver = false;
    };

    const _onDrop = (e:DragEvent) => {
        event?.stopPropagation()
        draggedOver = false

        onDrop(e)
    }
</script>

<div
    ondragover={onDragOver}
    ondragleave={onDragLeave}
    ondrop={_onDrop}
    class={[{ "drag-over": draggedOver }]}
    data-action="drop"
    role="button"
    tabindex="0"
>
    {localize("better-rolltables.label.DropRollTable")}
</div>

<style>
    div {
        border-radius: 4px;
        text-align: center;
        backdrop-filter: contrast(0.75);
        font-style: italic;
        padding: calc(50px - 1em);
        border-style: dotted;
        border-color: lightgray;
        margin-bottom: 5px;
    }
</style>
