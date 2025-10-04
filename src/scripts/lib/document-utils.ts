import Logger from "./Logger";

/**
 * Utility functions for working with Foundry documents
 */

/**
 * Check if a string is a valid UUID
 */
export function stringIsUuid(inId: unknown): inId is string {
    const valid = typeof inId === "string" && (inId.match(/\./g) || []).length && !inId.endsWith(".");
    if (valid) {
        return !!fromUuidSync(inId);
    } else {
        return false;
    }
}

/**
 * Get the document from a target (which may be a string UUID or an object with a document property)
 */
export function getDocument<T extends unknown>(target: string | T | { document: T }): T | undefined {
    if (stringIsUuid(target as any)) {
        return fromUuidSync(target as string) as T;
    }
    return (target as any)?.document ?? target;
}

/**
 * Get the UUID from a target (string UUID or document)
 */
export function getUuid(target: string | { uuid?: string }): string | false {
    if (stringIsUuid(target)) {
        return target;
    }
    const document = getDocument(target);
    return document?.uuid ?? false;
}
