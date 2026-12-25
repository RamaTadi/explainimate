**Jump game**: you stand at index 0 of an array. Each value is the **longest** jump you may take from that index (any shorter jump is allowed too). Can you reach the last index?

Why care: it is one of the most asked greedy questions, and "why does greedy work here?" is the follow-up.

**The greedy idea.** Do not explore every jump. Keep one number, `far`: the furthest index reachable so far. Walk left to right. An index beyond `far` can never be reached: answer no. Otherwise stretch `far` to `i + nums[i]` if that is further.

```python
def can_jump(nums):
    far = 0                          # furthest index reachable so far
    for i, step in enumerate(nums):
        if i > far:
            return False             # index i can never be reached
        far = max(far, i + step)
    return True

print(can_jump([2, 3, 1, 1, 4]))     # True
print(can_jump([3, 2, 1, 0, 4]))     # False
```

**Tracing it.** In `[2, 3, 1, 1, 4]`, index 0 gives `far = 2`. Index 1 gives `1 + 3 = 4`, already the last index. In `[3, 2, 1, 0, 4]`, every index up to 3 gives `far = 3` at most. Index 3 holds a 0, so `far` stays 3, and index 4 is beyond it: **False**.

**Why it is correct.** Jumps can be any length up to the value, so if you can reach `far`, you can reach every index before it. The reachable indices always form one solid block from 0 to `far`, and `far` alone describes it. No choice is lost by keeping only `far`.

**Cost.** One pass: **O(n)** time and **O(1)** extra space. Trying every jump with recursion would take exponential time.

**Gas station, same pattern.** Stations sit on a circle; `gas[i]` is fuel gained at station `i` and `cost[i]` is fuel to drive to the next. Keep a running tank. If it drops below 0 at station `i`, no start from the current start up to `i` can get past `i`, so restart just after `i` with an empty tank. If total gas is at least total cost, that last start works.

> "Jump game: scan once keeping the furthest reachable index. If the current index is beyond it, return False; otherwise extend it with i + nums[i]. Reachable indices form one block from 0, so this greedy is exact. O(n) time, O(1) space."
