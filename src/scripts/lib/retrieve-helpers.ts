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
