**Problem.** Two words are **anagrams** if they use the same letters, each the same number of times. Put anagrams into one group. All words are lowercase a to z.

| input | expected |
|---|---|
| `pool, stop, loop, plop, post` | `[pool, loop], [stop, post], [plop]` |

```python
from collections import defaultdict

def group_anagrams(words):
    groups = defaultdict(list)
    for word in words:
        key = [0] * 26
        for ch in word:
            key[ord(ch) - ord("a")] += 1
        groups[tuple(key)].append(word)
    return list(groups.values())

print(group_anagrams(["pool", "stop", "loop", "plop", "post"]))
# [['pool', 'loop'], ['stop', 'post'], ['plop']]
```

**The idea.** Give every word a **key** that is equal for anagrams and different for all other words. Then a dictionary from key to list does the grouping in one pass.

Here the key is a letter count: 26 numbers, one per letter. `ord` gives a letter's number in the computer's alphabet, so `ord(ch) - ord("a")` is 0 for a, 1 for b, and so on. "pool" and "loop" both have one l, two o and one p, so they get the same key.

`defaultdict(list)` creates an empty list the first time a key is used.

**Why `tuple`?** A dictionary key must not change later. A list can change, so Python refuses it: `TypeError: unhashable type: 'list'`. A tuple with the same numbers is fixed and is allowed.

**Trap: a set of letters as key.** "pool" and "plop" both use only the letters l, o and p. A set forgets **how many** of each there are, and would put them together.

**Alternative.** `"".join(sorted(word))` is a shorter key: both "pool" and "loop" become "loop". For words of k letters sorting costs O(k log k), counting only O(k). With n words, counting takes O(n × k) in total. For short words both are fine.

> "I build a key that is the same for all anagrams, either the sorted letters or a tuple of 26 letter counts, and group the words in a dictionary by that key. With counts it is O(n × k)."
