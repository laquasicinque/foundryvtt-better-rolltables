import type { AnyFunction, MaybeToObjectType, ToObjectType } from "../types";
import { CONSTANTS } from "../scripts/constants/constants";

export function getFlag<T extends foundry.abstract.Document.Any, Scope extends BrtScope<T>>(
    doc: MaybeToObjectType<T>,
    scope: Scope,
): FlagsForDocument<T>["better-rolltables"][Scope] {
    if ("getFlag" in doc) {
        return (doc.getFlag as AnyFunction)(
            CONSTANTS.MODULE_ID,
            scope,
        ) as FlagsForDocument<T>["better-rolltables"][Scope];
    }
    return (doc as ToObjectType<T> & { flags: Record<string, any> })?.flags?.[CONSTANTS.MODULE_ID]?.[
        scope
    ] as FlagsForDocument<T>["better-rolltables"][Scope];
}

export function setFlag<T extends foundry.abstract.Document.Any, Scope extends BrtScope<T>>(
    doc: MaybeToObjectType<T>,
    scope: Scope,
    value: FlagsForDocument<T>["better-rolltables"][Scope],
): void {
    if ("setFlag" in doc) {
        (doc.setFlag as AnyFunction)(CONSTANTS.MODULE_ID, scope, value);
    }
    foundry.utils.setProperty(doc, `flags.${CONSTANTS.MODULE_ID}.${scope as string}`, value);
}

type FlagsForDocument<T extends foundry.abstract.Document.Any> = FlagConfig[keyof FlagConfig &
    T[" fvtt_types_internal_document_name"]];
type BrtScope<T extends foundry.abstract.Document.Any> = keyof FlagsForDocument<T>["better-rolltables"];
