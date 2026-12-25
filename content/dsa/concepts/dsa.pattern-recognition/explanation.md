Most interview problems are a **known pattern in disguise**. Read the problem's **shape** (what the input looks like and what is asked) and map it to the technique built for that shape, before writing code.

Why care: interviewers ask "which approach, and why?" first. A pattern plus its reason is a plan, not a guess.

**Signals and the patterns they point to:**

| The problem says... | Try | Typical cost |
|---|---|---|
| sorted array, find a **pair** with a target sum | two pointers from both ends | O(n) |
| **contiguous** subarray or substring, longest / shortest with a rule | sliding window | O(n) |
| sorted data, or "smallest value that works" where the answer flips from no to yes once | binary search | O(log n) checks |
| "seen before?", count, pair in an **unsorted** array | hash map | O(n) |
| **fewest steps** in a grid or network, all moves cost the same | BFS (breadth-first search: explore level by level with a queue) | O(cells) |

**The same question, a different shape.** "Find two numbers that add to 10" uses two pointers if the array is sorted, and a hash map of seen values if it is not. The shape decides, not the wording.

**Let the input size guide you.** If n can be 100,000, an O(n²) loop is about 10 billion steps: too slow. O(n log n) is under 2 million steps. A large n asks for an O(n) or O(n log n) pattern.

**Verify before you commit.** Each pattern has a **precondition**, a fact that must be true for it to work:
- Two pointers on a pair needs **sorted** order, so moving a pointer predictably raises or lowers the sum.
- A sum-based sliding window needs **non-negative** numbers, so growing the window never lowers its sum. With negatives, use prefix sums with a hash map instead.
- Binary search needs a yes/no test that flips **exactly once** across the range.

Say out loud why the precondition holds. When nothing fits, start from brute force and ask which repeated work you can remove.

> "I read the shape: sorted plus pair means two pointers, contiguous range means sliding window, a monotonic yes/no means binary search, lookups mean a hash map, fewest steps means BFS. Then I check the precondition and the input size before coding."
