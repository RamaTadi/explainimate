The **exchange argument** is the standard way to prove a greedy algorithm gives the best answer. You take any optimal solution (one that is as good as possible) and transform it, one swap at a time, into the greedy solution, **without ever making it worse**. If that always works, greedy is optimal too.

Why care: "how do you know your greedy is correct?" separates guessing from understanding; an exchange argument answers it.

**The recipe.**
1. Let `O` be any optimal solution and `G` the greedy one.
2. Find the **first** place where they differ.
3. Show that replacing `O`'s choice there with `G`'s choice keeps `O` valid and no worse.
4. Repeat until `O` equals `G`. Since `O` never got worse, `G` is optimal.

**Example: interval scheduling.** Meetings: `[0,3], [1,2], [4,7], [3,5], [8,10], [6,9]`. Greedy (earliest finish first) picks `[1,2], [3,5], [6,9]`. Another optimal schedule is `[0,3], [4,7], [8,10]`. Both hold 3 meetings, but they differ.

- **Swap 1.** `O` starts with `[0,3]`; greedy took `[1,2]`, the meeting that ends first of all. So `[1,2]` ends no later than `[0,3]`, and it cannot clash with `O`'s next meeting, which started after 3. Still valid, still 3 meetings.
- **Swap 2.** Replace `[4,7]` with greedy's `[3,5]`. It starts after `[1,2]` ends (greedy checked that), and it ends at 5, no later than 7, so `[8,10]` still fits.
- **Swap 3.** Replace `[8,10]` with `[6,9]` the same way. Now `O` is exactly greedy's schedule, and it never lost a meeting.

**Could `O` have had more meetings?** An extra one would start after `O`'s third meeting ends, so after 9. Greedy would have seen it was free and taken it. So greedy's count is never smaller than the best.

**The key fact** in every swap: greedy's choice "uses up less" than the choice it replaces. Here, it ends no later, which leaves at least as much room for everything after.

**When the swap fails**, greedy may be wrong. For coins 1, 3, 4 and amount 6, putting greedy's 4 into the best answer 3 + 3 leaves 2, which needs two coins: the swap makes it worse.

> "To prove a greedy algorithm, use an exchange argument: take any optimal solution, swap its first difference for the greedy choice, and show it stays valid and no worse. Repeating turns it into the greedy solution, so greedy is optimal."
