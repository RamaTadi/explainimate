The **majority element** of an array is the value that appears **more than half** the time. **Boyer-Moore voting** finds it in one pass using only two variables.

Why care: "find the majority element" is a common interview question, and the follow-up is "now do it in O(1) space". A hash map of counts works, but it uses O(n) extra memory.

**The idea: votes cancel in pairs.** Imagine every item is a vote. Pair each vote with a vote for a *different* value and throw both away. The majority value has more votes than all other values together, so it can never be fully cancelled. Whatever survives is the majority.

**Doing it in one pass.** Keep a `candidate` and a `count`:
- If `count` is 0, the current value becomes the new candidate.
- If the value equals the candidate, `count` goes up by 1.
- Otherwise `count` goes down by 1: one candidate vote cancels against this different vote.

```python
def majority(a):
    candidate, count = None, 0
    for x in a:
        if count == 0:
            candidate = x
        count += 1 if x == candidate else -1
    return candidate

print(majority([2, 2, 1, 1, 1, 2, 2]))   # 2
```

Trace: `2, 2` push the count to 2. `1, 1` cancel both, so the count is 0. The next `1` becomes the candidate, and the following `2` cancels it. The last `2` becomes the candidate with count 1, and it is the answer: 2 appears 4 times out of 7.

Notice that the candidate changed along the way. That is fine: what matters is who is left when every cancellation is done.

**The catch.** The guarantee only holds if a majority really exists. For `[1, 2, 3]` the algorithm still returns something (3), but no value appears more than half the time. If the input does not promise a majority, do a **second pass** that counts the candidate and checks it appears more than n/2 times. That is still O(n) time and O(1) space.

**Cost.** One pass: O(n) time. Two variables: O(1) space.

> "I keep a candidate and a count. Matching values add a vote, different values cancel one, and at zero the next value takes over. The majority can't be cancelled out, so it survives. O(n) time, O(1) space; verify with a second pass if a majority isn't guaranteed."
