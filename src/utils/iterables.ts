export function* merge<T>(...args: Iterable<T>[]) {
    for (const item of args) yield* item;
}
