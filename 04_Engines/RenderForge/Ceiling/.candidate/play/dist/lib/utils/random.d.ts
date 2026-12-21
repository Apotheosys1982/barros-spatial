/**
 * Mulberry32: a small, fast, seeded PRNG.
 *
 * @param seed - 32-bit seed.
 * @returns A function returning the next value in [0, 1).
 */
declare const mulberry32: (seed: number) => () => number;
export { mulberry32 };
