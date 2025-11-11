import { Iter } from "it-al";
import { assertsActor, getActor, getCompendiumCollection, getRollTable } from "../../lib/getters";
import { getOrInsertComputed } from "../../lib/getOrInsert";
import { merge } from "../../../utils/iterables";
import Logger from "../../lib/Logger";
import { testRegexTable } from "../../lib/lib";

export async function findActorRollTables(actorUuid: string) {
    const actorToUpdate = await assertsActor(getActor(actorUuid));

    const compendiumsToCheck = [...getDefaultCompendiumsToCheck()];
    const rollTableFoldersToCheck = [...getDefaultFoldersToCheck()];
    const explicitRollTables = [...getDefaultRollTables()];

    const compendiums = [
        ...(await getCompendiums(
            compendiumNamesToReferences({
                compendiumIds: compendiumsToCheck,
                folderNames: rollTableFoldersToCheck,
            }),
        )),
    ];

    const [tablesFromPacks, tablesFromFolders] = await Promise.all([
        getRollTableDocsFromPacks(compendiums),
        getRollTablesFromFolderNames(rollTableFoldersToCheck),
    ]);

    const rollTablesToCheck = new Map<string, Set<RollTable>>();
    for (const [key, tables] of merge(tablesFromPacks, tablesFromFolders)) {
        const set = getOrInsertComputed(rollTablesToCheck, key, () => new Set());
        for (const table of tables) set.add(table);
    }

    const tables = await Promise.all(explicitRollTables.map(async (x) => getRollTable(x)));
    for (const table of tables) {
        if (table) getOrInsertComputed(rollTablesToCheck, table.name, () => new Set()).add(table);
    }

    if (rollTablesToCheck.size === 0) {
        Logger.warn(`tryToUpdateActorWithBRTActorList | No documents were found with these filters`, true);
        return;
    }

    const checkedTables = new Set<RollTable>();

    for (const tables of rollTablesToCheck.values()) {
        for (const table of tables) {
            if (
                !checkedTables.has(table) &&
                testRegexTable(actorToUpdate.name, table, {
                    enableAnySuffixMatch: false,
                    enableExactMatch: false,
                    forceCheckOnNameIfNotFoundedMatch: false,
                })
            ) {
                checkedTables.add(table);
            }
        }
    }

    if (checkedTables.size === 0) {
        Logger.warn(`tryToUpdateActorWithBRTActorList | No rolltables were found with this checks`, true);
        return;
    }

    return checkedTables;
}

function* getDefaultCompendiumsToCheck() {
    for (const compendium of game.packs) {
        if (compendium.metadata.label?.trim().startsWith("BRT")) {
            yield `${compendium.metadata.packageName}.${compendium.metadata.name}`;
        }
    }
}

function* getDefaultFoldersToCheck() {
    for (const folder of game.tables.folders) {
        if (folder.name?.trim().startsWith("BRT")) {
            yield folder.name;
        }
    }
    for (const folder of game.packs.folders) {
        if (folder.name?.trim().startsWith("BRT")) {
            yield folder.name;
        }
    }
}

function* getDefaultRollTables() {
    for (const rollTable of game.tables.contents) {
        if (rollTable.name?.trim().startsWith("BRT")) {
            yield rollTable.name;
        }
    }
}

function* compendiumNamesToReferences({
    folderNames,
    compendiumIds,
}: {
    folderNames: Iterable<string>;
    compendiumIds: Iterable<string>;
}) {
    const folders = new Set(folderNames);
    const compendiums = new Set(compendiumIds);
    console.log({ folders, compendiums });
    for (const pack of game.packs.contents) {
        if (pack.metadata.type === "RollTable" && folders.has(pack.folder?.name!)) {
            // TODO: Before Rewrite: add regex?
            if (compendiums.has(pack.metadata.id)) {
                yield `${pack.metadata.packageName}.${pack.metadata.name}`;
            }
        }
    }
}

async function getCompendiums(
    compendiumIds: Iterable<string>,
): Promise<Iterable<foundry.documents.collections.CompendiumCollection<"RollTable">>> {
    const items = await Iter.fromAsync(Iter.from(compendiumIds).map(getCompendiumCollection));

    return items.filterNullish() as Iterable<foundry.documents.collections.CompendiumCollection<"RollTable">>;
}

async function getRollTableDocsFromPacks(
    packs: Iterable<foundry.documents.collections.CompendiumCollection<"RollTable">>,
): Promise<Map<string, foundry.abstract.Document.ImplementationFor<"RollTable">[]>> {
    const mp = new Map<string, RollTable[]>();
    for (const pack of packs) {
        const comp = await getCompendiumCollection(pack);
        if (comp.metadata.type === "RollTable") {
            const docs = await comp.getDocuments();
            for (const doc of docs) {
                getOrInsertComputed(mp, doc.name, () => []).push(doc);
            }
        }
    }
    return mp;
}

async function getRollTablesFromFolderNames(namesIter: Iterable<string>): Promise<Map<string, RollTable[]>> {
    const mp = new Map<string, RollTable[]>();
    const names = new Set(namesIter);
    for (const folder of game.tables.folders) {
        if (names.has(folder.name)) {
            for (const doc of folder.contents) {
                getOrInsertComputed(mp, doc.name, () => []).push(doc);
            }
        }
    }

    return mp;
}
