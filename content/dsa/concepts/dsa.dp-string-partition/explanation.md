Some string questions ask whether a string can be **cut into valid pieces**: dictionary words ("word break") or palindromes, words that read the same backwards. The DP works on **cut positions**, the gaps between letters.

Why care: word break is a frequent interview question, and plain recursion on it retries the same leftover suffix again and again, which is exponential.

**Word break.** Can `"catsanddog"` be split into words from `{cat, cats, and, sand, dog}`?

**State.** `ok[i]` = True if the first `i` letters, `s[:i]`, can be split into words. So `i` is a cut position, from 0 to the length of the string.

**Base case.** `ok[0] = True`: the empty prefix needs no words.

**Transition.** A good split of `s[:i]` ends with some last word `s[j:i]`. Before that word, `s[:j]` must already be splittable. So:

`ok[i] = True` if some `j < i` has `ok[j]` True and `s[j:i]` in the dictionary.

```python
def word_break(s, words):
    words = set(words)                 # O(1) membership checks
    ok = [True] + [False] * len(s)
    for i in range(1, len(s) + 1):
        for j in range(i):
            if ok[j] and s[j:i] in words:
                ok[i] = True
                break
    return ok[len(s)]

print(word_break("catsanddog", ["cat", "cats", "and", "sand", "dog"]))   # True
```

The reachable cuts light up as 0, 3 ("cat"), 4 ("cats"), 7 ("sand" after 3, or "and" after 4), and finally 10 ("dog" after 7). Cut 10 is the whole string, so the answer is True. Each cut is decided once, using cuts already decided.

**Cost.** About n² pairs of cuts `(j, i)`, each one substring lookup in the set. Limiting `j` to the longest word's length makes it faster.

**Palindrome pieces.** To cut into palindromes, the same reachable-cut idea needs a fast "is `s[i..j]` a palindrome?" test. Build a table `is_pal[i][j]` from **short ranges to long ones**: a range is a palindrome if its two end letters match and the inside, which is shorter and therefore already known, is a palindrome. For `"abba"`, `"bb"` is one, so `"abba"` is too.

> "ok[i] says whether the first i letters can be split. ok[0] is True, and ok[i] is True if some earlier true cut j has s[j:i] in the word set. About n² checks."
