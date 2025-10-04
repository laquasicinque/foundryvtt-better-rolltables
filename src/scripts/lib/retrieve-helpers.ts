import type { GetDataReturnType } from "fvtt-types/utils";
import type { AnyConstructor, Prettify } from "../../types.ts";
import Logger from "./Logger.ts";

type GetterTypes =
    | Extract<foundry.abstract.Document.Type, "User" | "Actor" | "Macro" | "Scene" | "Item" | "RollTable" | "Folder">
    | "Journal";

async function getFromString<Name extends GetterTypes, T>(
    idOrUuidOrName: string,
    source: DocumentSource<Name, T>,
    ignoreName = false,
): Promise<T | undefined> {
    let result = ((await fromUuid(idOrUuidOrName)) || source.get(idOrUuidOrName)) as T;
    if (!ignoreName) result ??= source.getName(idOrUuidOrName) as T;
    return result;
}

function getFromStringSync<Name extends GetterTypes, T>(
    idOrUuidOrName: string,
    source: DocumentSource<Name, T>,
    ignoreName = false,
): T | undefined {
    let result = (fromUuidSync(idOrUuidOrName) || source.get(idOrUuidOrName)) as T;
    if (!ignoreName) result ??= source.getName(idOrUuidOrName) as T;
    return result;
}

type DocumentSource<Name extends GetterTypes, T> = Name extends "Journal"
    ? {
          get(
              id: string,
          ): T | undefined | foundry.documents.abstract.DocumentCollection.GetReturnType<"JournalEntry", any>;
          getName(
              name: string,
          ): T | undefined | foundry.documents.abstract.DocumentCollection.GetReturnType<"JournalEntry", any>;
      }
    : Name extends foundry.abstract.Document.Type
      ? {
            get(id: string): T | undefined | foundry.documents.abstract.DocumentCollection.GetReturnType<Name, any>;
            getName(
                name: string,
            ): T | undefined | foundry.documents.abstract.DocumentCollection.GetReturnType<Name, any>;
        }
      : never;

type GettersFor<Name extends GetterTypes, Class extends AnyConstructor> = Prettify<
    {
        [K in Name as `get${K}Async`]: (
            target: string | Class | { uuid: string; document: Class } | undefined,
            options: { ignoreError?: boolean; ignoreName?: boolean },
        ) => Promise<Class | undefined>;
    } & {
        [K in Name as `get${K}Sync`]: (
            target: string | Class | { uuid: string; document: Class } | undefined,
            options: { ignoreError?: boolean; ignoreName?: boolean },
        ) => Class | undefined;
    }
>;

function createGettersFor<const Name extends GetterTypes, Class extends AnyConstructor>(
    name: Name,
    ctor: Class,
    source: DocumentSource<Name, Class>,
): GettersFor<Name, Class> {
    return {
        [`get${name}Async`]: async (
            target: string | Class | { uuid: string; document: Class } | undefined,
            { ignoreError = false, ignoreName = true }: { ignoreError?: boolean; ignoreName?: boolean } = {},
        ) => {
            let targetTmp = target;

            if (!target) {
                throw Logger.error(`${name} is undefined`, true, target);
            }

            if (target instanceof ctor) {
                return target;
            }

            if (typeof targetTmp !== "string") {
                if ((targetTmp as { document: Class }).document) {
                    targetTmp = (targetTmp as { document: Class }).document;
                }
                if ((targetTmp as { uuid: string }).uuid) {
                    targetTmp = (targetTmp as { uuid: string }).uuid;
                }
            }

            if (targetTmp instanceof ctor) {
                return targetTmp;
            }

            let idOrUuidOrName = targetTmp as string;

            targetTmp = await getFromString<Name, Class>(idOrUuidOrName, source, ignoreName);

            if (!targetTmp) {
                if (ignoreError) {
                    Logger.warn(`${name} not found`, false, targetTmp);
                    return;
                } else {
                    throw Logger.error(`${name} not found`, true, targetTmp);
                }
            }
            // Type checking
            if (!(targetTmp instanceof ctor)) {
                if (ignoreError) {
                    Logger.warn(`Invalid ${name}`, false, targetTmp);
                    return;
                } else {
                    throw Logger.error(`Invalid ${name}}`, true, targetTmp);
                }
            }
            return targetTmp;
        },
        [`get${name}Sync`]: (
            target: string | Class | { uuid: string; document: Class } | undefined,
            { ignoreError = false, ignoreName = true }: { ignoreError?: boolean; ignoreName?: boolean } = {},
        ) => {
            let targetTmp = target;
            if (!target) {
                throw Logger.error(`${name} is undefined`, true, target);
            }

            if (target instanceof ctor) return target;

            if (typeof targetTmp !== "string") {
                if ((targetTmp as { document: Class }).document) {
                    targetTmp = (targetTmp as { document: Class }).document;
                }
                if ((targetTmp as { uuid: string }).uuid) {
                    targetTmp = (targetTmp as { uuid: string }).uuid;
                }
            }

            if (targetTmp instanceof ctor) {
                return targetTmp;
            }

            let idOrUuidOrName = targetTmp as string;

            targetTmp = getFromStringSync<Name, Class>(idOrUuidOrName, source, ignoreName);

            if (!targetTmp) {
                if (ignoreError) {
                    Logger.warn(`${name} not found`, false, targetTmp);
                    return;
                } else {
                    throw Logger.error(`${name} not found`, true, targetTmp);
                }
            }
            // Type checking
            if (!(targetTmp instanceof ctor)) {
                if (ignoreError) {
                    Logger.warn(`Invalid ${name}`, false, targetTmp);
                    return;
                } else {
                    throw Logger.error(`Invalid ${name}`, true, targetTmp);
                }
            }
            return targetTmp;
        },
    } as GettersFor<Name, Class>;
}

export const RetrieveHelpers = {
    /**
     *
     * @param {options}
     * @param {string} [options.documentName]
     * @param {string} [options.documentId]
     * @param {("User"|"Folder"|"Actor"|"Item"|"Scene"|"Combat"|"JournalEntry"|"Macro"|"Playlist"|"RollTable"|"Cards"|"ChatMessage"|"Setting"|"FogExploration")} [options.collection]
     * @param {string} [options.documentPack]
     * @param {boolean} [options.ignoreError=false]
     */
    retrieveUuid({
        documentName,
        documentId,
        documentCollectionType,
        documentPack,
        ignoreError = false,
    }> { documentName: string?, documentId?: string, documentCollectionType?: string, documentPack?: string, ignoreError?: boolean}): string | null {
        let uuid = null;
        if (documentCollectionType || documentPack === "world") {
            const collection = game.collections.get(documentCollectionType);
            if (!collection) {
                // DO NOTHING
                Logger.warn(`Cannot retrieve collection for ${collection}`);
            } else {
                // Get the original document, if the name still matches - take no action
                const original = documentId ? collection.get(documentId) : null;
                if (original) {
                    if (documentName) {
                        if (original.name !== documentName) {
                            // DO NOTHING
                        } else {
                            return original.uuid;
                        }
                    } else {
                        return original.uuid;
                    }
                }
                // Otherwise, find the document by ID or name (ID preferred)
                const doc = collection.find((e) => e.id === documentId || e.name === documentName) || null;
                if (doc) {
                    return doc.uuid;
                }
            }
        }
        if (documentPack) {
            const pack = RetrieveHelpers.getCompendiumCollectionSync(documentPack, ignoreError);
            if (!pack) {
                // DO NOTHING
                Logger.warn(`Cannot retrieve pack for ${documentPack}`);
            } else {
                // Get the original entry, if the name still matches - take no action
                const original = documentId ? pack.index.get(documentId) : null;
                if (original) {
                    if (documentName) {
                        if (original.name !== documentName) {
                            // DO NOTHING
                        } else {
                            return original.uuid;
                        }
                    } else {
                        return original.uuid;
                    }
                }

                // Otherwise, find the document by ID or name (ID preferred)
                const doc = pack.index.find((i) => i._id === documentId || i.name === documentName) || null;
                if (doc) {
                    return doc.uuid;
                }
            }
        }
        return uuid;
    },

    getDocument<T extends unknown>(target: string | T | { document: T }): T | undefined {
        if (RetrieveHelpers.stringIsUuid(target)) {
            target = fromUuidSync(target);
        }
        return target?.document ?? target;
    },

    stringIsUuid(inId: unknown): inId is string {
        const valid = typeof inId === "string" && (inId.match(/\./g) || []).length && !inId.endsWith(".");
        if (valid) {
            return !!fromUuidSync(inId);
        } else {
            return false;
        }
    },

    getUuid(target: string) {
        if (RetrieveHelpers.stringIsUuid(target)) {
            return target;
        }
        const document = this.getDocument(target);
        return document?.uuid ?? false;
    },

    getCompendiumCollectionSync(target, ignoreError = false, ignoreName = true) {
        let targetTmp = target;
        if (!targetTmp) {
            throw Logger.error(`CompendiumCollection is undefined`, true, targetTmp);
        }
        if (targetTmp instanceof foundry.documents.collections.CompendiumCollection) {
            return targetTmp;
        }
        // This is just a patch for compatibility with others modules
        if (targetTmp.document) {
            targetTmp = targetTmp.document;
        }
        if (targetTmp.uuid) {
            targetTmp = targetTmp.uuid;
        }

        if (targetTmp instanceof foundry.documents.collections.CompendiumCollection) {
            return targetTmp;
        }
        if (RetrieveHelpers.stringIsUuid(targetTmp)) {
            targetTmp = fromUuidSync(targetTmp);
        } else {
            if (game.packs.get(targetTmp)) {
                targetTmp = game.packs.get(targetTmp);
            } else if (!ignoreName && game.packs.getName(targetTmp)) {
                targetTmp = game.packs.getName(targetTmp);
            }
        }
        // }
        if (!targetTmp) {
            if (ignoreError) {
                Logger.warn(`CompendiumCollection is not found`, false, targetTmp);
                return;
            } else {
                throw Logger.error(`CompendiumCollection is not found`, true, targetTmp);
            }
        }
        // Type checking
        if (!(targetTmp instanceof CompendiumCollection)) {
            if (ignoreError) {
                Logger.warn(`Invalid CompendiumCollection`, false, targetTmp);
                return;
            } else {
                throw Logger.error(`Invalid CompendiumCollection`, true, targetTmp);
            }
        }
        return targetTmp;
    },

    getCompendiumCollectionAsync: async <
        T extends
            foundry.documents.collections.CompendiumCollection.DocumentName = foundry.documents.collections.CompendiumCollection.DocumentName,
    >(
        target:
            | string
            | foundry.documents.collections.CompendiumCollection<T>
            | { uuid: string; document: foundry.documents.collections.CompendiumCollection<T> }
            | undefined,
        ignoreError = false,
        ignoreName = true,
    ): Promise<foundry.documents.collections.CompendiumCollection<T> | undefined> => {
        let targetTmp = target;
        if (!targetTmp) {
            throw Logger.error(`CompendiumCollection is undefined`, true, targetTmp);
        }
        if (targetTmp instanceof foundry.documents.collections.CompendiumCollection) {
            return targetTmp;
        }
        // This is just a patch for compatibility with others modules
        if (typeof targetTmp !== "string") {
            if (targetTmp.document) {
                targetTmp = targetTmp.document;
            }
            if ((targetTmp as { uuid: string }).uuid) {
                targetTmp = (targetTmp as { uuid: string }).uuid;
            }
        }

        if (targetTmp instanceof foundry.documents.collections.CompendiumCollection) {
            return targetTmp;
        }

        let idOrUuidOrName = targetTmp as string;

        targetTmp = ((await fromUuid(idOrUuidOrName)) ||
            game.packs.get(idOrUuidOrName)) as foundry.documents.collections.CompendiumCollection<T>;
        if (!ignoreName)
            targetTmp ??= game.packs.getName(idOrUuidOrName) as foundry.documents.collections.CompendiumCollection<T>;

        if (!targetTmp) {
            if (ignoreError) {
                Logger.warn(`CompendiumCollection is not found`, false, targetTmp);
                return;
            } else {
                throw Logger.error(`CompendiumCollection is not found`, true, targetTmp);
            }
        }
        // Type checking
        if (!(targetTmp instanceof foundry.documents.collections.CompendiumCollection)) {
            if (ignoreError) {
                Logger.warn(`Invalid CompendiumCollection`, false, targetTmp);
                return;
            } else {
                throw Logger.error(`Invalid CompendiumCollection`, true, targetTmp);
            }
        }
        return targetTmp;
    },

    ...createGettersFor("User", User, game.users),
    ...createGettersFor("Actor", Actor, game.actors),
    ...createGettersFor("Journal", foundry.documents.collections.Journal, game.journal),
    ...createGettersFor("Macro", Macro, game.macros),
    ...createGettersFor("Scene", Scene, game.scenes),
    ...createGettersFor("Item", Item, game.items),
    ...createGettersFor("RollTable", RollTable, game.tables),
    ...createGettersFor("Folder", Folder, game.folders),

    getPlaylistSoundPathSync(target, ignoreError = false, ignoreName = true) {
        let targetTmp = target;
        if (!targetTmp) {
            throw Logger.error(`PlaylistSound is undefined`, true, targetTmp);
        }
        if (targetTmp instanceof PlaylistSound) {
            return targetTmp.path;
        }
        // This is just a patch for compatibility with others modules
        if (targetTmp.document) {
            targetTmp = targetTmp.document;
        }
        if (targetTmp.uuid) {
            targetTmp = targetTmp.uuid;
        }

        if (targetTmp instanceof PlaylistSound) {
            return targetTmp;
        }
        if (typeof targetTmp === "string" || targetTmp instanceof String) {
            return targetTmp;
        }
        if (RetrieveHelpers.stringIsUuid(targetTmp)) {
            targetTmp = fromUuidSync(targetTmp);
        } else {
            targetTmp = game.playlists.contents
                .flatMap((playlist) => playlist.sounds.contents)
                .find((playlistSound) => {
                    return playlistSound.id === targetTmp || playlistSound.name === targetTmp;
                });
        }
        if (!targetTmp) {
            if (ignoreError) {
                Logger.warn(`PlaylistSound is not found`, false, targetTmp);
                return;
            } else {
                throw Logger.error(`PlaylistSound is not found`, true, targetTmp);
            }
        }
        // Type checking
        // if (!(targetTmp instanceof PlaylistSound)) {
        //   if (ignoreError) {
        //     Logger.warn(`Invalid PlaylistSound`, false, targetTmp);
        //     return;
        //   } else {
        //     throw Logger.error(`Invalid PlaylistSound`, true, targetTmp);
        //   }
        // }
        return targetTmp.path;
    },

    async getPlaylistSoundPathAsync(target, ignoreError = false, ignoreName = true) {
        let targetTmp = target;
        if (!targetTmp) {
            throw Logger.error(`PlaylistSound is undefined`, true, targetTmp);
        }
        if (targetTmp instanceof PlaylistSound) {
            return targetTmp.path;
        }
        // This is just a patch for compatibility with others modules
        if (targetTmp.document) {
            targetTmp = targetTmp.document;
        }
        if (targetTmp.uuid) {
            targetTmp = targetTmp.uuid;
        }

        if (targetTmp instanceof PlaylistSound) {
            return targetTmp;
        }
        if (typeof targetTmp === "string" || targetTmp instanceof String) {
            return targetTmp;
        }
        if (RetrieveHelpers.stringIsUuid(targetTmp)) {
            targetTmp = await fromUuid(targetTmp);
        } else {
            targetTmp = game.playlists.contents
                .flatMap((playlist) => playlist.sounds.contents)
                .find((playlistSound) => {
                    return playlistSound.id === targetTmp || playlistSound.name === targetTmp;
                });
        }
        if (!targetTmp) {
            if (ignoreError) {
                Logger.warn(`PlaylistSound is not found`, false, targetTmp);
                return;
            } else {
                throw Logger.error(`PlaylistSound is not found`, true, targetTmp);
            }
        }
        // Type checking
        if (!(targetTmp instanceof PlaylistSound)) {
            if (ignoreError) {
                Logger.warn(`Invalid PlaylistSound`, false, targetTmp);
                return;
            } else {
                throw Logger.error(`Invalid PlaylistSound`, true, targetTmp);
            }
        }
        return targetTmp.path;
    },

    getTokenSync(target, ignoreError = false, ignoreName = true) {
        let targetTmp = target;
        if (!targetTmp) {
            throw Logger.error(`Token is undefined`, true, targetTmp);
        }
        if (targetTmp instanceof Token) {
            return targetTmp;
        }
        if (targetTmp instanceof TokenDocument) {
            targetTmp = targetTmp?.object ?? targetTmp;
            return targetTmp;
        }
        if (targetTmp instanceof Actor) {
            if (targetTmp.token) {
                targetTmp = canvas.tokens.get(targetTmp.token);
            } else {
                targetTmp = targetTmp.prototypeToken;
            }
            if (!targetTmp) {
                if (ignoreError) {
                    Logger.warn(`Token is not found`, false, targetTmp);
                    return;
                } else {
                    throw Logger.error(`Token is not found`, true, targetTmp);
                }
            }
            return targetTmp;
        }
        // This is just a patch for compatibility with others modules
        if (targetTmp.document) {
            targetTmp = targetTmp.document;
        }
        if (targetTmp.uuid) {
            targetTmp = targetTmp.uuid;
        }
        if (targetTmp instanceof Token) {
            return targetTmp;
        }
        if (RetrieveHelpers.stringIsUuid(targetTmp)) {
            targetTmp = fromUuidSync(targetTmp);
        } else {
            targetTmp = canvas.tokens?.placeables.find((t) => {
                return t.id === target;
            });
            if (!ignoreName) {
                targetTmp = canvas.tokens?.placeables.find((t) => {
                    return t.name === target;
                });
            }
        }
        if (!targetTmp) {
            if (ignoreError) {
                Logger.warn(`Token is not found`, false, targetTmp);
                return;
            } else {
                throw Logger.error(`Token is not found`, true, targetTmp);
            }
        }
        targetTmp = targetTmp?.token ?? targetTmp;
        if (targetTmp instanceof TokenDocument) {
            targetTmp = targetTmp?.object ?? targetTmp;
        }
        // Type checking
        // if (!(targetTmp instanceof Token)) {
        //   if (ignoreError) {
        //     Logger.warn(`Invalid Token`, false, targetTmp);
        //     return;
        //   } else {
        //     throw Logger.error(`Invalid Token`, true, targetTmp);
        //   }
        // }
        return targetTmp;
    },
} as const;
