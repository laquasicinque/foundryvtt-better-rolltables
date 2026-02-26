export type MaybeGetter<T> = T | (() => T);

export type MaybeArray<T> = T | T[];
export type AnyArray = any[];
export type AnyFunction = (...args: any[]) => any;
export type AnyConstructor = { new (...args: any[]): any };

export type DeepPartial<T extends object> = _DeepPartial<T>;

type _DeepPartial<T> = T extends object
    ? T extends AnyArray | AnyFunction | AnyConstructor
        ? T
        : {
              [K in keyof T]?: _DeepPartial<T[K]>;
          }
    : T;

export type TupleOf<
    Value,
    Length extends number,
    Result extends readonly Value[] = [],
> = Result["length"] extends Length ? Result : TupleOf<Value, Length, [...Result, Value]>;

export type TupleFirst<Tuple extends readonly unknown[]> =
    Tuple extends Readonly<[infer Head, ...(readonly unknown[])]> ? Head : never;

export type TupleExcludingFirst<Tuple extends readonly unknown[]> =
    Tuple extends Readonly<[unknown, ...infer Tail]> ? Tail : never;

export type TupleLast<Tuple extends readonly unknown[]> =
    Tuple extends Readonly<[...infer _, infer Last]> ? Last : never;

export type TupleExcludingLast<Tuple extends readonly unknown[]> =
    Tuple extends Readonly<[...infer Rest, unknown]> ? Rest : never;

export type UnionToIntersection<U> = (U extends unknown ? (k: U) => void : never) extends (k: infer I) => void
    ? I
    : never;

export type AllKeys<T> = T extends unknown ? keyof T : never;

export type ObjectUnionMerged<T> = Prettify<
    {
        [K in SharedKeys<T>]: T[K];
    } & {
        [K in Exclude<AllKeys<T>, SharedKeys<T>>]?: T extends unknown ? (K extends keyof T ? T[K] : never) : never;
    }
>;

export type SharedKeys<T> = [T] extends [unknown] ? keyof T : never;

export type Consumer<T> = (event: T) => void;
export type Producer<T> = () => T;

export type Values<T> = T extends ArrayLike<unknown> ? T[number] : T[keyof T];

export type AllOrNone<T> = T | { [K in keyof T]?: never };
export type OneOf<T extends readonly unknown[]> = T[number];

export type UnionSameKeys<T> = keyof T;
export type OnlySelectedPartial<T, K extends keyof T> = T extends unknown
    ? Prettify<Partial<Pick<T, K>> & Required<Omit<T, K>>>
    : never;

export type Prettify<T> = {
    [K in keyof T]: T[K];
} & {};

export type PropertiesOnly<T> = {
    [K in keyof T as T[K] extends Function ? never : K]: T[K];
};
export type ToObjectType<T> = "toObject" extends keyof T
    ? T["toObject"] extends AnyFunction
        ? ReturnType<T["toObject"]>
        : never
    : never;

export type MaybeToObjectType<T> = T | ToObjectType<T>;

export type KeyVals<T> = Values<{
    [K in keyof T]: [K, T[K]];
}>;

export type SvelteApplicationSvelteOptions = {
    component: any;
} & Record<string, unknown>;

export type Configuration<T = {}> = (
    | foundry.applications.api.ApplicationV2.Configuration
    | foundry.applications.api.DialogV2.Configuration
) & {
    form: {
        onChange: (
            this: foundry.applications.api.ApplicationV2,
            event: InputEvent,
            form: HTMLFormElement,
            formData: foundry.applications.ux.FormDataExtended,
        ) => void;
        svelte: SvelteApplicationSvelteOptions;
    };
} & T;
