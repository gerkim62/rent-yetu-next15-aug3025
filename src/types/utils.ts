/**
 * Expands a type recursively to make the mapped output clean and readable
 */
export type ExpandRecursively<T> = T extends object
  ? T extends (...args: unknown[]) => unknown
    ? T
    : { [K in keyof T]: ExpandRecursively<T[K]> }
  : T;

/**
 * Makes a type deeply mutable (removes readonly from all levels)
 */
export type Mutable<T> =ExpandRecursively<
  T extends ReadonlyArray<infer U> // handles arrays & tuples
    ? Mutable<U>[]
    : T extends object
      ? { -readonly [K in keyof T]: Mutable<T[K]> }
      : T
>;

type MutableArrays<T> = {
  [K in keyof T]: T[K] extends readonly (infer U)[] ? U[] : T[K];
};

export function toMutable<T extends Record<string, readonly unknown[]>>(obj: T): MutableArrays<T> {
  // @ts-expect-error .fromEntries returns [string, unknown][] instead of [keyof T, valueOf T][]
  return Object.fromEntries(
    Object.entries(obj).map(([k, v]) => [k, Array.from(v)])
  );
}

export function isNonEmptyArray<T>(
  arr: readonly T[] | undefined
): arr is [T, ...T[]] {
  return Array.isArray(arr) && arr.length > 0;
}

export function isNumber(val: unknown): val is number {
  return typeof val === "number" && !isNaN(val);
}
