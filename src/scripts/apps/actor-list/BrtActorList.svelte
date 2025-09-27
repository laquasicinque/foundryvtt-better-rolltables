<script lang="ts">
    import FormButtons from "../../../components/FormButtons.svelte";
    import FormGroup from "../../../components/FormGroup.svelte";
    import { localize } from "../../../utils/localize.js";
    import { CONSTANTS } from "../../constants/constants.js";

    type Props = {
        rollTableList: FlagConfig['Actor']['better-rolltables']['brt-actor-list-roll-table-list']
        currencies: FlagConfig['Actor']['better-rolltables']['brt-actor-list-currencies']
        brtTypes: string[]
    }
    let { rollTableList = [], currencies = "", brtTypes = [] }: Props = $props();

    let data = {
        [CONSTANTS.FLAGS.ACTOR_LIST.CURRENCIES]: '',
        [CONSTANTS.FLAGS.ACTOR_LIST.ROLL_TABLES_LIST]: [],
    } as FlagConfig['Actor']['better-rolltables']

    $effect(() => {
        data[CONSTANTS.FLAGS.ACTOR_LIST.CURRENCIES] = currencies
        data[CONSTANTS.FLAGS.ACTOR_LIST.ROLL_TABLES_LIST] = foundry.utils.deepClone(rollTableList)
    })

    const BUTTONS = [
        {
            type: "submit",
            action: "submit",
            icon: "fas fa-save",
            label: localize("better-rolltables.label.SaveList"),
        },
        {
            type: "button",
            action: "grant",
            icon: "fas fa-bullseye",
            label: localize("better-rolltables.label.GrantToTarget"),
        },
        {
            type: "button",
            action: "clear",
            icon: "fas fa-eraser",
            label: localize("better-rolltables.label.Clear"),
        },
        {
            type: "button",
            action: "populate",
            icon: "fas fa-person-walking-arrow-loop-left",
            label: localize("better-rolltables.label.Populate"),
        },
        {
            type: "button",
            action: "clearandpopulate",
            icon: "fas fa-person-arrow-up-from-line",
            label: localize("better-rolltables.label.ClearAndPopulate"),
        },
    ];
</script>

<div
    style="border-radius: 4px;
    text-align: center;
    backdrop-filter: contrast(0.75);
    font-style: italic;
    padding: calc(50px - 1em);
    border-style: dotted;
    border-color: lightgray;
    margin-bottom: 5px;"
    data-action="drop"
    role="button"
    tabindex="0"
>
    {localize("better-rolltables.label.DropRollTable")}
</div>

<section>
    <FormGroup label={localize("better-rolltables.label.Currencies")}>
        <input
            type="text"
            data-currencies="currencies"
            name="flags.better-rolltables.brt-actor-list-currencies"
            bind:value={currencies}
        />
    </FormGroup>
</section>

<section>
    <table class="flex-col">
        <thead
            ><tr class="flexrow">
                <th style="flex: 0 1 80px">Quantity</th>
                <th style="flex: 0 1 120px">Rolltable</th>
                <th>Name</th>
                <th class="controls" style="flex: 0 1 auto"></th>
            </tr></thead
        >
        <tbody class="scrollable">
            {#each rollTableList as result, i (result.uuid)}
                <tr class="flexrow">
                    <td style="flex: 0 1 80px">
                        <input
                            data-uuid="uuid"
                            name="flags.better-rolltables.brt-actor-list-roll-table-list.{i}.uuid"
                            type="hidden"
                            value={result.uuid}
                        />
                        <input
                            data-quantity="quantity"
                            name="flags.better-rolltables.brt-actor-list-roll-table-list.{i}.quantity"
                            type="number"
                            bind:value={result.quantity}
                        />
                    </td>
                    <td style="flex: 0 1 120px">
                        <select
                            data-brtType="brtType"
                            name="flags.better-rolltables.brt-actor-list-roll-table-list.{i}.brtType"
                            bind:value={result.brtType}
                        >
                            {#each brtTypes as brtType}
                                <option value={brtType}>{brtType}</option>
                            {/each}
                        </select>
                    </td>
                    <td class="flexrow">
                        <img class="noflex" src={result.img} width="32" height="32" alt={result.name} />
                        <a href="javascript:void" data-action="render" onclick={handleClick} class="link-button">
                            {result.name}
                        </a>
                    </td>
                    <td class="controls flexrow" style="flex: 0 1 auto">
                        <button
                            style="flex: 0 1 auto; aspect-ratio: 1;"
                            type="button"
                            data-action="delete"
                            onclick={handleClick}
                            class="delete-button"
                        >
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </td>
                </tr>
            {/each}
        </tbody>
    </table>
</section>

<footer class="form-footer">
    <FormButtons buttons={BUTTONS} />
</footer>

<style>
    .link-button {
        background: none;
        border: none;
        color: inherit;
        text-decoration: underline;
        cursor: pointer;
        padding: 0;
        font: inherit;
    }

    .delete-button {
        background: none;
        border: none;
        color: inherit;
        cursor: pointer;
        padding: 2px;
    }

    .delete-button:hover {
        color: #ff4444;
    }
</style>
