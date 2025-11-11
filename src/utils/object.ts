export function objectIsEmpty(obj: Record<PropertyKey, unknown>) {
    return obj && typeof obj === "object" && Object.keys(obj).length === 0;
}
