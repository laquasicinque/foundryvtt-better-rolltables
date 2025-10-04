<script lang="ts">
    import FormButtons from "../../../components/FormButtons.svelte";
    import FormGroup from "../../../components/FormGroup.svelte";
    import { localize } from "../../../utils/localize.js";
    import { CONSTANTS } from "../../constants/constants.js";
    import DragDropBox from "../../../components/DrapDropBox.svelte";
    import Logger from "../../lib/Logger.js";
    import { RetrieveHelpers } from "../../lib/retrieve-helpers.js";
    import { BRTUtils } from "../../core/utils.js";

    type Props = {
        rollTableList: BRT.RollTableListExtended[];
        currencies: string;
        brtTypes: string[];
        actor: foundry.documents.Actor.Implementation
    };
    let { rollTableList = [], currencies = "", brtTypes = [], actor }: Props = $props();

    let data = {
        [CONSTANTS.FLAGS.ACTOR_LIST.CURRENCIES]: "",
        [CONSTANTS.FLAGS.ACTOR_LIST.ROLL_TABLES_LIST]: [],
    } as FlagConfig["Actor"]["better-rolltables"];

    $effect(() => {
        data[CONSTANTS.FLAGS.ACTOR_LIST.CURRENCIES] = currencies;
        data[CONSTANTS.FLAGS.ACTOR_LIST.ROLL_TABLES_LIST] = foundry.utils.deepClone(rollTableList);
    });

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
    ] as const;

    const onDrop = async (e: DragEvent) => {
        const data = foundry.applications.ux.TextEditor.implementation.getDragEventData(e) as { uuid: string, type: string, collection: string};

        const rollTables = await validateDrops(data)
        if (!rollTables) return

        for (const rollTable of rollTables) {
            updateQuantity(rollTable.uuid,
                     BRTUtils.retrieveBRTRollAmount(rollTable) || "1",
                BRTUtils.retrieveBRTType(rollTable),
            )
        }

                Logger.info(
            Logger.i18nFormat(`${CONSTANTS.MODULE_ID}.label.WarningAddedRollTables`, {
                amount: rollTables.length,
                name: actor.name,
            }),
            true,
        );
    };

    function updateQuantity (uuid: string, quantity: string | null = null, brtType: string | null = null) {
        const list = actor.getFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.ACTOR_LIST.ROLL_TABLES_LIST) ?? []
        const existing = list.find(e => e.uuid === uuid)

        if (existing) {
            existing.quantity = quantity || existing.quantity
            existing.brtType = brtType || existing.brtType
        } else {
            list.push({
                quantity: quantity || "1",
                brtType: brtType || "none",
                uuid
            })
        }

        actor.setFlag(CONSTANTS.MODULE_ID, CONSTANTS.FLAGS.ACTOR_LIST.ROLL_TABLES_LIST, list)
    }

    const validateDrops = (data: { uuid: string; type: string; collection: string }) => {
        switch (data.type) {
            case "Folder":
                return dropFolder(data);
            case "RollTable":
                return dropRollTable(data);
            case "Compendium":
                return dropPack(data);
            default:
                Logger.warn(Logger.i18nFormat(`${CONSTANTS.MODULE_ID}.label.WarningInvalidDocument`, {}), true);
                return false;
        }
    };

    const dropFolder = async (data: { uuid: string; type: string }): Promise<RollTable[] | false> => {
        const folder = await fromUuid<Folder<"RollTable">>(data.uuid);
        if (folder?.type !== "RollTable") {
            Logger.warn(Logger.i18nFormat(`${CONSTANTS.MODULE_ID}.label.WarningInvalidDocument`, {}), true);
            return false;
        }

        const rollTables = folder.contents;
        if (!rollTables.length) {
            Logger.warn(Logger.i18nFormat(`${CONSTANTS.MODULE_ID}.label.WarningEmptyDocument`, {}), true);
            return false;
        }

        return rollTables;
    };

    const dropRollTable = async (data: { uuid: string; type: string }): Promise<RollTable[]> => {
        const rollTable = await RetrieveHelpers.getRollTableAsync(data.uuid);
        return [rollTable];
    };

    const dropPack = async (data: { collection: string; type: string }): Promise<RollTable[] | false> => {
        const pack = await RetrieveHelpers.getCompendiumCollectionAsync<"RollTable">(data.collection);

        if (pack?.metadata.type !== "RollTable") {
            Logger.warn(localize(`${CONSTANTS.MODULE_ID}.label.WarningInvalidDocument`, {}), true);
            return false;
        }

        const index = await pack.getIndex();

        const rollTables = index.map((rollTable) => {
            return {
                ...rollTable,
                quantity: BRTUtils.retrieveBRTRollAmount(rollTable as unknown as RollTable) || "1",
                brtType: BRTUtils.retrieveBRTType(rollTable as unknown as RollTable),
            };
        });

        if (!rollTables.length) {
            Logger.warn(Logger.i18nFormat(`${CONSTANTS.MODULE_ID}.label.WarningEmptyDocument`, {}), true);
            return false;
        }
        return rollTables as unknown as RollTable[];
    };
</script>

<DragDropBox {onDrop}></DragDropBox>

<FormGroup label={localize("better-rolltables.label.Currencies")}>
    <input
        type="text"
        data-currencies="currencies"
        name="flags.better-rolltables.brt-actor-list-currencies"
        bind:value={currencies}
    />
</FormGroup>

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
                    <img class="noflex" src={result.img} width="32" height="32" loading="lazy" alt={result.name} />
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

    tbody {
        height: inherit;
        flex: inherit;
        width: 100%;
    }

    table {
        display: flex;
        flex-flow: column nowrap;
    }

    select {
        text-transform: capitalize;
    }
</style>
