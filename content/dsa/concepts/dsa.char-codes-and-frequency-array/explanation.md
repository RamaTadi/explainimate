Computers store every character as a number, its **character code**. In Python, `ord(ch)` gives that number: `ord('a')` is 97, `ord('b')` is 98, and so on up to `ord('z')`, which is 122. The lowercase letters are consecutive.

That simple fact turns letters into array indices. It gives a fast, tiny way to count letters, which is the standard answer to "are these two strings anagrams?"

```python
def letter_counts(word):           # assumes lowercase a-z only
    count = [0] * 26               # one slot per letter
    for ch in word:
        count[ord(ch) - ord('a')] += 1
    return count

print(ord('l') - ord('a'))                                 # 11
print(letter_counts("listen") == letter_counts("silent"))  # True
```

**From letter to slot.** Subtracting the code of `'a'` shifts the letters down so they start at zero: `'a'` becomes 0, `'b'` becomes 1, and `'z'` becomes 25. Those are exactly the indices of a 26-slot array. So `count[ord(ch) - ord('a')] += 1` finds the right slot in one step and adds one.

**Counting a word.** Scan the string once. Each character costs one subtraction and one array update, both O(1). For `"listen"`, slots 11 (l), 8 (i), 18 (s), 19 (t), 4 (e) and 13 (n) each end at 1, and the other 20 slots stay 0.

**Anagrams.** Two strings are **anagrams** when they use the same letters the same number of times, like `listen` and `silent`. Count both and compare the two arrays. Equal arrays mean anagrams. If the lengths differ, you can say no immediately.

**Cost.** The scan is **O(n)** time. The array always has 26 slots, however long the strings are, so the extra space is **O(1)**. Sorting both strings and comparing also works, but costs O(n log n).

**The limit.** The trick needs a small, known alphabet. For capitals, digits or any Unicode text, use a hash map of counts instead: same idea, any key.

> "Characters are numbers, so ord(ch) − ord('a') maps a–z to 0–25. A 26-slot array counts letters with one O(1) update per character. Two strings are anagrams when their count arrays match: O(n) time and constant extra space."
