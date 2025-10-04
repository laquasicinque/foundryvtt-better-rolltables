export function getOrInsert<K, V>(map: Map<K, V>, key: K, value: V): V {
    if (map.has(key)) return map.get(key) as V;
    map.set(key, value);
    return map.get(key) as V;
}

export function getOrInsertComputed<K, V>(map: Map<K, V>, key: K, valueFn: (key: K) => V): V {
    if (map.has(key)) return map.get(key) as V;
    map.set(key, valueFn(key));

    return map.get(key) as V;
}
