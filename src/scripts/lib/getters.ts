import { createCoercer } from "./coercer";
import Logger from "./Logger";
import { stringIsUuid } from "./document-utils";
import type { AnyConstructor, AnyFunction } from "../../types";

const gettables = {
    user: {
        get collection() {
            return game.users;
        },
        class: User,
    },
    actor: {
        get collection() {
            return game.actors;
        },
        class: Actor as typeof Actor<Actor.SubType & string>,
    },
    journal: {
        get collection() {
            return game.journal;
        },
        class: foundry.documents.collections.Journal,
    },
    macro: {
        get collection() {
            return game.macros;
        },
        class: Macro,
    },
    scene: {
        get collection() {
            return game.scenes;
        },
        class: Scene,
    },
    item: {
        get collection() {
            return game.items;
        },
        class: Item as typeof Item<Item.SubType & string>,
    },
    rollTable: {
        get collection() {
            return game.tables;
        },
        class: RollTable,
    },
    folder: {
        get collection() {
            return game.folders;
        },
        class: Folder,
    },
    compendiumCollection: {
        get collection() {
            return game.packs;
        },
        class: foundry.documents.collections.CompendiumCollection,
    } as {
        collection: typeof game.packs;
        class: typeof foundry.documents.collections.CompendiumCollection<foundry.documents.collections.CompendiumCollection.DocumentName>;
        forceType?: <T extends foundry.documents.collections.CompendiumCollection.DocumentName>(
            resolvable: GetFromResolvable<foundry.documents.collections.CompendiumCollection<T>>,
        ) => Promise<foundry.documents.collections.CompendiumCollection<T>>;
        forceTypeSync?: <T extends foundry.documents.collections.CompendiumCollection.DocumentName>(
            resolvable: GetFromResolvable<foundry.documents.collections.CompendiumCollection<T>>,
        ) => foundry.documents.collections.CompendiumCollection<T>;
    },
} as const;

type Gettables = typeof gettables;
type GettableKeys = keyof Gettables;

type GetFromResolvable<Class> = Class extends unknown ? string | Class | { uuid: string } | { document: Class } : never;
type GetterFn<K extends GettableKeys, TElse> = Gettables[K] extends {
    forceType?: infer Fun extends AnyFunction;
    forceTypeSync?: infer SyncFun extends AnyFunction;
}
    ? // Match the returntype Promise of the regular result
      TElse extends (...args: any[]) => Promise<unknown>
        ? Fun
        : SyncFun
    : TElse;

type Fn<Input, Output> = (input: Input) => Output;
type InstanceOf<K extends GettableKeys> = InstanceType<(typeof gettables)[K]["class"]>;

export const getUser = _createGetter("user");
export const getActor = _createGetter("actor");
export const getJournal = _createGetter("journal");
export const getMacro = _createGetter("macro");
export const getScene = _createGetter("scene");
export const getItem = _createGetter("item");
export const getRollTable = _createGetter("rollTable");
export const getFolder = _createGetter("folder");
export const getCompendiumCollection = _createGetter("compendiumCollection");

export const getUserSync = _createSyncGetter("user");
export const getActorSync = _createSyncGetter("actor");
export const getJournalSync = _createSyncGetter("journal");
export const getMacroSync = _createSyncGetter("macro");
export const getSceneSync = _createSyncGetter("scene");
export const getItemSync = _createSyncGetter("item");
export const getRollTableSync = _createSyncGetter("rollTable");
export const getFolderSync = _createSyncGetter("folder");
export const getCompendiumCollectionSync = _createSyncGetter("compendiumCollection");

export const assertsUser = _createAsserter("user");
export const assertsActor = _createAsserter("actor");
export const assertsJournal = _createAsserter("journal");
export const assertsMacro = _createAsserter("macro");
export const assertsScene = _createAsserter("scene");
export const assertsItem = _createAsserter("item");
export const assertsRollTable = _createAsserter("rollTable");
export const assertsFolder = _createAsserter("folder");
export const assertsCompendiumCollection = _createAsserter("compendiumCollection");

type X = typeof assertsRollTable;

type AssertFn<K extends GettableKeys> = <T>(
    input: unknown,
) => typeof input extends Promise<unknown>
    ? Promise<InstanceType<Gettables[K]["class"]>>
    : InstanceType<Gettables[K]["class"]>;

function _createAsserter<K extends GettableKeys>(k: K): AssertFn<K> {
    // NOTE: we don't cache gettables[k].class here as I'm not confident the instance will be always be the same/available
    // as collections aren't
    return (
        input: unknown,
    ): typeof input extends Promise<unknown>
        ? Promise<InstanceType<Gettables[K]["class"]>>
        : InstanceType<Gettables[K]["class"]> => {
        if (input instanceof Promise) {
            return (async function _assertAsync() {
                const result = await input;

                _asserts(result, gettables[k].class);

                return result;
            })() as any; // I don't wanna do this but TS can't understand this type well enough
        }

        _asserts(input, gettables[k].class);

        return input;
    };
}

function _asserts<Cls extends AnyConstructor>(input: unknown, cls: Cls): asserts input is Cls {
    if (!(input instanceof cls)) throw new TypeError(`Expected ${cls}. Received ${input}`);
}

function _createGetter<K extends GettableKeys>(
    k: K,
): GetterFn<K, Fn<GetFromResolvable<InstanceOf<K>>, Promise<InstanceOf<K> | undefined>>> {
    const gettable = gettables[k];
    const { class: cls } = gettable;

    return createCoercer<typeof cls, GetFromResolvable<typeof cls>>(
        (val): val is typeof cls => val instanceof cls,
        function* (val) {
            let value = val;
            if (!value) throw Logger.error(`${k} is undefined`, true, value);

            if (typeof value !== "string") {
                if ((value as { document: typeof cls }).document) {
                    value = yield (value as { document: typeof cls }).document;
                }
                if ((value as { uuid: string }).uuid) {
                    value = (value as { uuid: string }).uuid;
                }
            } else {
                yield fromUuid(value);
                yield gettable.collection.get(value) as unknown as typeof cls;
                // yield source.getName(idOrUuidOrName) as T;
            }
        },
        { async: true },
    ) as GetterFn<K, Fn<GetFromResolvable<InstanceOf<K>>, Promise<InstanceOf<K> | undefined>>>;
}

function _createSyncGetter<K extends GettableKeys>(
    k: K,
): GetterFn<K, Fn<GetFromResolvable<InstanceOf<K>>, InstanceOf<K> | undefined>> {
    const gettable = gettables[k];
    const { class: cls } = gettable;

    return createCoercer<typeof cls, GetFromResolvable<typeof cls>>(
        (val): val is typeof cls => val instanceof cls,
        function* (val) {
            let value = val;
            if (!value) throw Logger.error(`${k} is undefined`, true, value);

            if (typeof value !== "string") {
                if ((value as { document: typeof cls }).document) {
                    value = yield (value as { document: typeof cls }).document;
                }
                if ((value as { uuid: string }).uuid) {
                    value = (value as { uuid: string }).uuid;
                }
            } else {
                yield fromUuidSync(value) as unknown as typeof cls;
                yield gettable.collection.get(value) as unknown as typeof cls;
                // yield source.getName(idOrUuidOrName) as T;
            }
        },
    ) as GetterFn<K, Fn<GetFromResolvable<InstanceOf<K>>, InstanceOf<K> | undefined>>;
}

/**
 * Get a token from various input types (Token, TokenDocument, Actor, UUID, ID, or name)
 */
export function getTokenSync(target: GetFromResolvable<Token>): Token | dnd5e.documents.TokenDocument5e | undefined {
    if (!target) {
        throw Logger.error(`Token is undefined`, true, target);
    }
    if (target instanceof Token) {
        return target;
    }
    if (target instanceof TokenDocument) {
        return target?.object ?? target;
    }
    if (target instanceof Actor) {
        if (target.token) {
            return canvas.tokens?.get(target.token.id);
        } else {
            return target.prototypeToken as any;
        }
    }
    // This is just a patch for compatibility with others modules
    if (target.document) {
        target = target.document;
    }
    if (target.uuid) {
        target = target.uuid;
    }
    if (target instanceof Token) {
        return target;
    }
    if (stringIsUuid(target)) {
        target = fromUuidSync(target);
    } else {
        target = canvas.tokens?.placeables.find((t) => t.id === target || t.name === target);
    }
    if (!target) {
        Logger.warn(`Token is not found`, false, target);
        return;
    }
    const token = target?.token ?? target;
    if (token instanceof TokenDocument) {
        return token?.object ?? token;
    }
    return token;
}
