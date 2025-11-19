<script lang="ts">
    import type { MaybeGetter } from "../types";
    import { toValue } from "../utils/toValue";
    import { localize } from "../utils/localize";
    import { getContext } from "svelte";

    export type ExtendedButton = Omit<foundry.applications.api.DialogV2.Button, "callback"> & {
        hide?: () => unknown;
        disabled?: MaybeGetter<boolean>;
        callback?: (e: MouseEvent) => void;
    };

    type FormButtonsProps = {
        buttons?: readonly ExtendedButton[];
    };

    let { buttons: buttonsProp}: FormButtonsProps = $props();

    let contextBtns = getContext('buttons') as ExtendedButton[]
    $inspect(contextBtns)
    let btns = $derived<readonly ExtendedButton[]>(buttonsProp ?? contextBtns ?? [])
    let defaultDefined = $derived(() => btns.some((btn) => btn.default));

    let buttons = $derived(
        btns
            .filter((btn) => !btn.hide?.())
            .map((btn, index) => ({
                ...btn,
                default: index === 0 && !defaultDefined ? true : btn.default,
                label: localize(btn.label),
                disabled: toValue(btn.disabled ?? false),
                style: Object.values(btn.style ?? {})
                    .map(([key, value]) => `${key}: ${value};`)
                    .join(""),
            })),
    );
    $inspect(buttons)

</script>

{#each buttons as button (button.label)}
    <button
        class={button.class}
        type={button.type}
        style={button.style}
        disabled={button.disabled}
        data-action={button.action}
        onclick={(e) => {
            if (button.type === "button") e.preventDefault();
            button.callback?.(e);
        }}
    >
        {#if button.icon}
            <i class={button.icon}></i>
        {/if}
        {button.label}
    </button>
{/each}
