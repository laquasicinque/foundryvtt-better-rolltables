export function randomItem<T>(arr: ArrayLike<T>) {
    const randomIndex = Math.floor(arr.length * Math.random());
    return arr[randomIndex];
}
