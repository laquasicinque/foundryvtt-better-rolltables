import type { MaybeArray } from "../types";

export function randomItem<T>(arr: ArrayLike<T>) {
    const randomIndex = Math.floor(arr.length * Math.random());
    return arr[randomIndex];
}

export function castArray<T>(value: MaybeArray<T>): T[] {
    return Array.isArray(value) ? value : [value];
}
