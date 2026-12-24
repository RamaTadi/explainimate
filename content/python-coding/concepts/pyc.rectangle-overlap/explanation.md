**Problem.** Each rectangle is given as `(x1, y1, x2, y2)`: its bottom-left corner, then its top-right corner. The sides are parallel to the axes. Do the two rectangles share any area?

| a | b | overlap? |
|---|---|---|
| `(1, 1, 5, 4)` | `(3, 2, 7, 6)` | `True` |
| `(1, 1, 5, 4)` | `(6, 2, 8, 5)` | `False` |
| `(1, 1, 5, 4)` | `(2, 5, 5, 7)` | `False` |

```python
def overlap(a, b):
    ax1, ay1, ax2, ay2 = a
    bx1, by1, bx2, by2 = b
    in_x = ax1 < bx2 and bx1 < ax2
    in_y = ay1 < by2 and by1 < ay2
    return in_x and in_y

print(overlap((1, 1, 5, 4), (3, 2, 7, 6)))   # True
print(overlap((1, 1, 5, 4), (6, 2, 8, 5)))   # False
print(overlap((1, 1, 5, 4), (2, 5, 5, 7)))   # False
```

**The idea.** Imagine each rectangle casting a shadow on the x-axis: a stretch from `x1` to `x2`. Two stretches overlap when **each one starts before the other one ends**. That is `in_x`. Do the same on the y-axis for `in_y`. The rectangles share area only if **both** pairs of shadows overlap.

This turns a problem about shapes into two small problems about stretches of a line. It takes the same few comparisons for any rectangles, so the time is constant, O(1).

**Trap: checking one axis only.** In the third example the shadows on the x-axis overlap, but one rectangle floats above the other. Without the `in_y` test the answer would be wrong.

**Ask the interviewer:** do rectangles that only touch along an edge count as overlapping? With `<` they do not, because they share no area. If touching should count, use `<=`.

**Listed in public interview-prep sources:** Infosys; data scientist roles. Sources: [internshala.com](https://internshala.com/blog/infosys-coding-interview-questions-and-answers/).

> "Two rectangles overlap when their ranges overlap on both axes. Two ranges overlap when each starts before the other ends, so that is four comparisons and O(1) time."
