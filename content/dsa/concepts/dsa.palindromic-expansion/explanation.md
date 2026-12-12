A **palindrome** reads the same forwards and backwards, like `"aba"` or `"abba"`. Every palindrome mirrors around its middle, its **centre**. So to find palindromes inside a string, start at each possible centre and grow outward while the two ends match.

Why care: "longest palindromic substring" is a very common string question. A **substring** is a run of neighbouring characters, like `"abb"` inside `"cabbad"`.

**Two kinds of centre.** An odd-length palindrome has one middle character: `"aba"` centres on `b`. An even-length one centres on the **gap between two characters**: `"abba"` centres between the two `b`s. A string of length n has n character centres and n - 1 gap centres.

```python
def expand(s, l, r):
    while l >= 0 and r < len(s) and s[l] == s[r]:
        l -= 1                    # grow outward while the ends match
        r += 1
    return s[l + 1:r]             # the last window that matched

def longest_palindrome(s):
    best = ""
    for c in range(len(s)):
        for p in (expand(s, c, c), expand(s, c, c + 1)):
            if len(p) > len(best):
                best = p
    return best

print(longest_palindrome("cabbad"))   # abba
```

**Trace on `"cabbad"`.** Centre on `a`: the next pair is `c` and `b`, no match, so the palindrome is just `"a"`. The same happens for each single letter. Centre on the gap between the two `b`s: `b == b`, grow; `a == a`, grow; `c` vs `d` fails. The answer is `"abba"`. Single-letter centres alone would **never** find it, because they only make odd lengths.

**Why it is fast.** Two pointers start at the centre and move apart: `l` goes left, `r` goes right. They stop at the first mismatch, so no work is wasted on substrings that can't be palindromes.

**Cost.** 2n - 1 centres, each growing at most n/2 steps: **O(n²) time** and **O(1) extra space**. Checking every substring would take O(n²) substrings times O(n) per check: O(n³).

> "Every palindrome mirrors around a centre: a character for odd length, a gap for even length. Try all 2n - 1 centres and expand two pointers outward while the characters match, keeping the longest. O(n²) time, O(1) space."
