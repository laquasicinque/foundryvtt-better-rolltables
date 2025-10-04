export function createCoercer<T = unknown, Arg = unknown>(
    validator: (val: unknown) => val is T,
    coercer: (val: Arg) => Generator<unknown>,
    { async = false } = {},
) {
    return async
        ? async function (val: Arg) {
              if (validator(val)) return val;

              const it = coercer(val);
              let { value, done } = it.next();

              while (!done) {
                  if (value instanceof Promise) {
                      const awaited = await value;
                      if (validator(awaited)) return awaited;
                      ({ value, done } = it.next(awaited));
                  } else {
                      if (validator(value)) return value;
                      ({ value, done } = it.next(value));
                  }
              }
          }
        : function (val: Arg) {
              if (validator(val)) return val;
              const it = coercer(val);
              let { value, done } = it.next();
              while (!done) {
                  if (validator(value)) return value;
                  ({ value, done } = it.next(value));
              }
          };
}

export function coerce<T>(
    val: unknown,
    validator: (val: unknown) => val is T,
    coercer: (val: unknown) => Generator<unknown>,
) {
    if (validator(val)) return val;

    const it = coercer(val);
    let { value, done } = it.next();
    while (!done) {
        if (validator(value)) return value;
        ({ value, done } = it.next(value));
    }
}
