<script lang="ts">
    import FormButtons from "../../../components/FormButtons.svelte";
    import FormGroup from "../../../components/FormGroup.svelte";
    import { localize } from "../../../utils/localize.js";
    import { CONSTANTS } from "../../constants/constants.js";
    import DragDropBox from "../../../components/DrapDropBox.svelte";
    import Logger from "../../lib/Logger.js";
    import { BRTUtils } from "../../core/utils.js";
    import { assertsRollTable, getCompendiumCollection, getRollTable, getRollTableSync } from "../../lib/getters.js";
    import API from "../../API.ts";
    import ItemPilesHelpers from "../../lib/item-piles-helpers.js";
    import { findActorRollTables } from "./findActorRolltables.ts";

    type Props = {
        rollTableList: BRT.RollTableListExtended[];
        currencies: string;
        brtTypes: string[];
        actor: foundry.documents.Actor.Implementation;
    };
    let { rollTableList = [], currencies = "", brtTypes = [], actor }: Props = $props();

    let data = $state({
        [CONSTANTS.FLAGS.ACTOR_LIST.CURRENCIES]: currencies,
        [CONSTANTS.FLAGS.ACTOR_LIST.ROLL_TABLES_LIST]: foundry.utils.deepClone(rollTableList),
    });

    // is this good UX?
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
            callback: (e: MouseEvent) => {},
        },
        {
            type: "button",
            action: "grant",
            icon: "fas fa-bullseye",
            label: localize("better-rolltables.label.GrantToTarget"),
            callback: (e: MouseEvent) => {
                e.preventDefault();
                grantLoot();
            },
        },
        {
            type: "button",
            action: "clear",
            icon: "fas fa-eraser",
            label: localize("better-rolltables.label.Clear"),
            callback: (e: MouseEvent) => {
                e.preventDefault();
                clear();
            },
        },
        {
            type: "button",
            action: "populate",
            icon: "fas fa-person-walking-arrow-loop-left",
            label: localize("better-rolltables.label.Populate"),
            callback: async (e: MouseEvent & { currentTarget: HTMLButtonElement }) => {
                e.preventDefault();
                const el = e.currentTarget;
                el.disabled = true;
                await populate();
                el.disabled = false;
            },
        },
        {
            type: "button",
            action: "clearandpopulate",
            icon: "fas fa-person-arrow-up-from-line",
            label: localize("better-rolltables.label.ClearAndPopulate"),
            callback: async (e: MouseEvent & { currentTarget: HTMLButtonElement }) => {
                e.preventDefault();
                const el = e.currentTarget;

                el.disabled = true;
                clear();
                await populate();

                el.disabled = false;
            },
        },
    ] as const;

    let localRollableTablesList = $derived(data["brt-actor-list-roll-table-list"]);
    let localCurrencies = $derived(data["brt-actor-list-currencies"]);

    const onDrop = async (e: DragEvent) => {
        const data = foundry.applications.ux.TextEditor.implementation.getDragEventData(e) as {
            uuid: string;
            type: string;
            collection: string;
        };

        const rollTables = await validateDrops(data);
        if (!rollTables) return;

        updateQuantity(rollTables);

        Logger.info(
            localize(`${CONSTANTS.MODULE_ID}.label.WarningAddedRollTables`, {
                amount: rollTables.length.toString(),
                name: actor.name,
            }),
            true,
        );
    };

    function clear() {
        data["brt-actor-list-currencies"] = "";
        data["brt-actor-list-roll-table-list"] = [];
    }

    async function populate() {
        const rollTables = await findActorRollTables(actor.uuid);
        if (!rollTables?.size) return;

        updateQuantity(rollTables);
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
                Logger.warn(localize(`${CONSTANTS.MODULE_ID}.label.WarningInvalidDocument`), true);
                return false;
        }
    };

    const dropFolder = async (data: { uuid: string; type: string }): Promise<RollTable[] | false> => {
        const folder = await fromUuid<Folder<"RollTable">>(data.uuid);
        if (folder?.type !== "RollTable") {
            Logger.warn(localize(`${CONSTANTS.MODULE_ID}.label.WarningInvalidDocument`), true);
            return false;
        }

        const rollTables = folder.contents;
        if (!rollTables.length) {
            Logger.warn(localize(`${CONSTANTS.MODULE_ID}.label.WarningEmptyDocument`), true);
            return false;
        }

        return rollTables;
    };

    const dropRollTable = async (data: { uuid: string; type: string }): Promise<RollTable[]> => {
        const rollTable = (await getRollTable(data.uuid))!;
        return [rollTable];
    };

    const dropPack = async (data: { collection: string; type: string }): Promise<RollTable[] | false> => {
        const pack = await getCompendiumCollection<"RollTable">(data.collection);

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
            Logger.warn(localize(`${CONSTANTS.MODULE_ID}.label.WarningEmptyDocument`), true);
            return false;
        }
        return rollTables as unknown as RollTable[];
    };

    function deleteRollTable(uuid: string) {
        data["brt-actor-list-roll-table-list"] = data["brt-actor-list-roll-table-list"].filter((x) => x.uuid !== uuid);
    }

    function openRollTable(tableId: string) {
        const table = getRollTableSync(tableId);
        table?.sheet?.render(true);
    }

    function updateQuantity(
        tableResolvables: (BRT.RollTableListExtended | (RollTable & { quantity: string; brtType: string }))[],
    ) {
        const newList = new Map(data["brt-actor-list-roll-table-list"].map((x) => [x.uuid, x]));

        for (const tableResolvable of tableResolvables) {
            const table = assertsRollTable(getRollTableSync(tableResolvable));
            const quantity = BRTUtils.retrieveBRTRollAmount(table) || "1";
            const brtType = BRTUtils.retrieveBRTType(table);
            if (newList.has(table.uuid)) {
                const existing = newList.get(table.uuid)!;
                existing.quantity = quantity ?? existing.quantity;
                existing.brtType = brtType ?? existing.brtType;
            } else {
                newList.set(table.uuid, {
                    uuid: table.uuid,
                    quantity: quantity || "1",
                    brtType: brtType || "none",
                    img: table.img as string,
                    name: table.name,
                });
            }
        }

        data["brt-actor-list-roll-table-list"] = [...newList.values()];
    }

    async function grantLoot() {
        const actor = game.user.targets.first()?.actor;

        if (!actor) {
            Logger.warn(localize(`${CONSTANTS.MODULE_ID}.label.WarningNoTarget`), true);
            return;
        }

        const rollTableArray = await Promise.all(
            data["brt-actor-list-roll-table-list"].map(async ({ quantity, brtType, uuid }) => {
                const rollTable = (await getRollTable(uuid))!;
                return {
                    quantity,
                    brtType,
                    uuid,
                    rollTable,
                };
            }),
        );

        Hooks.callAll(`${CONSTANTS.MODULE_ID}.preGrantRollTables`, actor, rollTableArray);

        for (const table of rollTableArray) {
            await API.addRollTableItemsToActor({
                table: table.uuid,
                actor,
                options: {
                    rollsAmount: table.quantity,
                    rollAsTableType: table.brtType,
                },
            });
        }

        await ItemPilesHelpers.addCurrencies(actor, data["brt-actor-list-currencies"]);

        Hooks.callAll(`${CONSTANTS.MODULE_ID}.grantRollTables`, actor, rollTableArray);
    }
</script>

<DragDropBox {onDrop}></DragDropBox>

<FormGroup label={localize("better-rolltables.label.Currencies")}>
    <input
        type="text"
        data-currencies="currencies"
        name="flags.better-rolltables.brt-actor-list-currencies"
        bind:value={localCurrencies}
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
        {#each localRollableTablesList as result, i (result.uuid)}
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
                    <a data-action="render" onclick={() => openRollTable(result.uuid)} class="link-button">
                        {result.name}
                    </a>
                </td>
                <td class="controls flexrow" style="flex: 0 1 auto">
                    <button
                        style="flex: 0 1 auto; aspect-ratio: 1;"
                        type="button"
                        data-action="delete"
                        onclick={() => deleteRollTable(result.uuid)}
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
