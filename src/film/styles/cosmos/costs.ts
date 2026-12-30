/** Writes needed by each of 16 pushes when the array starts with room for 1 and doubles when full. */
export const COSTS = Array.from({ length: 16 }, (_, i) => (i > 0 && (i & (i - 1)) === 0 ? i + 1 : 1));
