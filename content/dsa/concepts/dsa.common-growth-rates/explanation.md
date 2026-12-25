Almost every complexity answer in an interview is one of **five growth rates**. Knowing their order, and one example of each, lets you judge an algorithm in seconds.

Why care: "order these complexities" and "give an example of O(log n)" are classic warm-up questions, and choosing between two solutions usually means comparing two of these.

**The five, from fastest to slowest** (`n` is the input size):

| Big-O | Name | What the algorithm does | Example |
|---|---|---|---|
| O(1) | constant | a fixed number of steps, whatever `n` is | read `a[5]` from an array |
| O(log n) | logarithmic | halves the remaining range each step | binary search in a sorted list |
| O(n) | linear | looks at every item once | sum a list |
| O(n log n) | "n log n" | about log n rounds of n work | an efficient sort |
| O(n²) | quadratic | compares every pair of items | two nested loops over the list |

**What log n means.** `log n` (here, log base 2) is how many times you can halve `n` before you reach 1. Halving 1,000 takes about 10 steps, because 2¹⁰ = 1,024. So a logarithmic algorithm barely notices the input getting bigger: double `n` and it needs just one more step.

**Step counts side by side** (rounded):

```text
n        1    log n    n        n log n    n²
10       1    3        10       33         100
100      1    7        100      664        10,000
1,000    1    10       1,000    9,966      1,000,000
```

**The gaps grow.** At `n = 10` every rate looks cheap. At `n = 1,000`, `n²` is a thousand times more work than `n`. Plotted on one chart, `1` and `log n` stay almost flat, `n` is a straight line, `n log n` curves up gently and `n²` shoots off the top. That is why improving an O(n²) solution to O(n log n) or O(n) is the usual goal of an interview follow-up.

**Rule of thumb.** If you see halving, think `log n`. One pass, think `n`. Sorting, think `n log n`. A loop inside a loop over the same data, think `n²`.

> "From fastest to slowest: O(1), O(log n), O(n), O(n log n), O(n²). Examples: array indexing, binary search, one pass over a list, efficient sorting, nested loops over all pairs. At n = 1,000 that is roughly 1, 10, 1,000, 10,000 and a million steps."
