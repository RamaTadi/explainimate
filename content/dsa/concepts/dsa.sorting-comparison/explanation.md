Every sort produces the same output, so choosing one is about **trade-offs**: speed, extra memory, stability and the shape of the input.

Why care: "merge sort vs quick sort?", "what is a stable sort?" and "which sort for nearly sorted data?" are all asked in fresher interviews.

| sort | best | average | worst | extra space | stable |
|---|---|---|---|---|---|
| bubble | O(n) | O(n²) | O(n²) | O(1) | yes |
| selection | O(n²) | O(n²) | O(n²) | O(1) | no |
| insertion | O(n) | O(n²) | O(n²) | O(1) | yes |
| merge | O(n log n) | O(n log n) | O(n log n) | O(n) | yes |
| quick | O(n log n) | O(n log n) | O(n²) | O(log n) | no |

**In place.** An in-place sort rearranges the array itself with little extra memory. Quick sort only needs its recursion, about O(log n). Merge sort needs an O(n) buffer for merging.

**Stable.** A sort is **stable** if items with equal keys keep the order they came in. Take records already sorted by name: Ana B, Ben A, Cy B, Dee A. Sort them by grade. A stable sort gives Ben, Dee, Ana, Cy: inside each grade the names stay alphabetical. Selection sort gives Ben, Dee, **Cy, Ana**: its long-distance swaps flipped two equal keys. Stability matters whenever you sort by one key after another.

**Input shape.** Big-O hides how the data looks. On 200 shuffled numbers, insertion sort makes about 10,000 comparisons, while merge and quick sort make about 1,300 and 1,400. On nearly sorted numbers, where each item is only a few places off, insertion sort needs only about 200 and beats both.

**Rules of thumb.**
- Small or **nearly sorted** data: insertion sort.
- Need stability or a **guaranteed** O(n log n), and can spare memory: merge sort.
- General in-memory sorting with little memory: quick sort with a random pivot.
- Bubble and selection sort are mainly for teaching.

Library sorts combine these, e.g. merge sort plus insertion sort for short runs.

> "Merge sort is O(n log n) always and stable but needs O(n) extra space; quick sort is O(n log n) on average, in place, but O(n²) worst case and unstable. Stable means equal keys keep their order. For nearly sorted data, insertion sort is close to O(n)."
