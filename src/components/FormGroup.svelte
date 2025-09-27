<script lang="ts">
    import type { ClassValue } from "svelte/elements";
    import { localize } from "../utils/localize";

    type FormGroupProps = {
        label: string;
        hint?: string;
        disabled?: boolean;
        children?: Function;
        stacked?: boolean;
        inline?: boolean;
        slim?: boolean;
        units?: string;
        class?: ClassValue;
    };

    const {
        label,
        hint = "",
        children,
        stacked,
        slim,
        inline,
        units,
        disabled,
        class: classNames,
    }: FormGroupProps = $props();

    const id = $props.id();
</script>

<div class={["form-group", { stacked, slim, inline, disabled }, classNames]}>
    <!-- Let core code handle this -->
    <!-- svelte-ignore a11y_label_has_associated_control -->
    <label class={{ "faded-ui": disabled }} for={id}
        >{localize(label)}
        {#if units}
            <span class="units">(${localize(units)})</span>
        {/if}
    </label>
    <div
        class={["form-fields"]}
        {@attach (el) => {
            requestAnimationFrame(() => {
                const input = el.querySelector("input, select, textarea, button");
                if (input) input.id = id;
            });
        }}
    >
        {@render children?.()}
    </div>
    {#if hint}
        <p class={["hint", { "faded-ui": disabled }]}>{localize(hint)}</p>
    {/if}
</div>
