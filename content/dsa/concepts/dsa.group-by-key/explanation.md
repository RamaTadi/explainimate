To put "matching" items into groups, give each item a **canonical key**: one value that comes out the same for every member of a group and different for every other group. Then a hash map from key to list does the grouping in a single pass.

Why care: "group anagrams" is a very common interview question, and the real skill it tests is choosing the key.

**The example.** Two words are **anagrams** when they use the same letters the same number of times, in any order: "eat", "tea" and "ate". Sorting a word's letters throws the order away, so every anagram gets the same sorted string.

```python
from collections import defaultdict

words = ["eat", "tea", "tan", "ate", "nat", "bat"]
groups = defaultdict(list)          # missing key -> starts as []
for w in words:
    key = "".join(sorted(w))        # "eat" -> "aet"
    groups[key].append(w)

print(list(groups.values()))
# [['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]
```

**How it works.**
1. For each word, compute its key: "eat" → "aet", "tan" → "ant", "bat" → "abt".
2. Use the key to find a list in the map and append the word. `defaultdict(list)` creates an empty list the first time a key appears.
3. Words with equal keys land in the same list. The map's values are the groups.

The key does all the work. It must be **equal exactly when two items belong together**. If it were too loose (for example, word length), non-anagrams would mix. If it were too strict (the word itself), anagrams would split apart.

**Cost.** With n words of up to k letters, sorting each word costs O(k log k), so the whole job is **O(n · k log k)** time. Every word is stored once, so the space is O(n · k).

**A key without sorting.** Count the letters instead: a tuple of 26 numbers (how many a's, how many b's, …). Anagrams have equal counts. Building it is O(k) per word, so the total is O(n · k). Use a **tuple**, not a list, because map keys must be hashable, and a list is not.

**The general pattern.** Whenever a question says "group the items that are the same in some way", ask: what single value is identical for exactly the items that belong together? Then group with a map.

> "I map each item to a canonical key that is equal exactly for items in the same group, then append items to a hash map of key to list. For anagrams the key is the sorted letters, O(n · k log k), or a 26-count tuple, O(n · k)."
