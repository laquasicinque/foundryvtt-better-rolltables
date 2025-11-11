/**
 * Creates a coercion function that attempts to transform a value through a series of transformations
 * until it passes validation. The coercer generator yields transformation attempts, and the first
 * value that passes the validator is returned.
 *
 * @param validator - Type guard function that checks if a value is of the desired type
 * @param coercer - Generator function that yields transformation attempts
 * @param options - Configuration options, set async: true to handle promises in the coercion chain
 * @returns A function that attempts to coerce values to type T
 */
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

/**
 * Attempts to coerce a value to type T by running it through a series of transformations
 * until one passes validation. Returns the first successfully validated value or undefined.
 *
 * @param val - The value to coerce
 * @param validator - Type guard function that checks if a value is of the desired type
 * @param coercer - Generator function that yields transformation attempts
 * @returns The coerced value of type T, or undefined if no transformation succeeds
 */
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
