**Rabin-Karp** finds a pattern in a text by comparing **numbers instead of strings**: the hash (a number computed from the characters) of the pattern and of each same-length text window. Characters are compared only when the numbers are equal.

Why care: "what is a rolling hash?" is a senior string question, and rolling hashes also find repeated or copied text.

**The trick: a rolling hash.** Hashing each window from scratch costs O(m) for pattern length m. A **rolling hash** updates in O(1) as the window slides: remove the leaving character, shift, add the entering one.

With digits, a 3-digit window is a number. From `314` to `141`: subtract 300, times 10, add 1. To keep numbers small, keep the remainder modulo a fixed number (11 here, a large prime in real code):

```
text 31415926, pattern 592 → hash 592 % 11 = 9
window:  314  141  415  159  592
hash:     6    9    8    5    9
```

**Equal hashes do not prove a match.** `141` also hashes to 9: a **collision**, or **spurious hit**. So confirm every hash match by comparing characters. At `592` they really match: index 4.

```python
def rabin_karp(text, p, base=256, mod=1_000_000_007):
    m = len(p)
    if m > len(text):
        return -1
    high = pow(base, m - 1, mod)   # weight of the leftmost char
    hp = hw = 0
    for i in range(m):
        hp = (hp * base + ord(p[i])) % mod   # ord: letter → number
        hw = (hw * base + ord(text[i])) % mod
    for i in range(len(text) - m + 1):
        if hw == hp and text[i:i + m] == p:   # confirm
            return i
        if i + m < len(text):                 # roll
            hw = ((hw - ord(text[i]) * high) * base + ord(text[i + m])) % mod
    return -1
```

**Cost.** Each roll is O(1), so the search is **O(n + m) on average**. If collisions are frequent, every window needs a character check: **O(n·m)** worst case. A large prime modulus keeps them rare.

**Rabin-Karp vs KMP.** KMP guarantees O(n + m). Rabin-Karp is simpler and can look for **many patterns of the same length** at once by keeping their hashes in a set.

> "Rabin-Karp compares a rolling hash of each text window with the pattern's hash, updating it in O(1) per slide, and verifies characters only on a hash match. Average O(n + m); collisions can push it to O(n·m)."
