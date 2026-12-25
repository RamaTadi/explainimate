Building a string one piece at a time with `s += c` looks harmless, but it can be **O(n²)**. The fast way is to collect the pieces in a list and **join** them once, which is **O(n)**.

This is a favourite interview follow-up: "your code is correct, but what does that loop cost?"

```python
# Slow: every += builds a brand-new string
s = ""
for ch in "hello":
    s += ch          # copies 1, 2, 3, 4, 5 characters

# Fast: collect pieces, build the string once
parts = []
for ch in "hello":
    parts.append(ch) # O(1) amortized: a list is a dynamic array
s = "".join(parts)   # copies each character exactly once
print(s)             # hello
```

**Why `+=` is slow.** Strings are immutable: they can never be extended in place. So `s += ch` makes a new string one character longer and copies every character of the old one into it. Building "hello" copies 1, then 2, 3, 4 and 5 characters: 15 copies for 5 letters. For n characters that is 1 + 2 + ... + n, about **n²/2** copies. For 1,000 characters, about half a million.

**Why `join` is fast.** The list does not copy the partial string. Each `append` only adds a reference to the piece at the end of a dynamic array: O(1) amortized, as the lesson on amortized analysis showed. At the end, `"".join(parts)` adds up the total length, creates the final string once and copies each character exactly once. Appends plus one join: about 2n steps, **O(n)**.

**The same idea in Java.** Java's `String` is also immutable, so `s += c` in a loop has the same O(n²) cost. Use a `StringBuilder`: `append` adds to a growable buffer, and `toString()` builds the final string once.

**Rule of thumb.** Concatenating a few strings once is fine. Concatenating inside a loop that runs n times is the warning sign: switch to a list and `join`, or a builder.

> "Strings are immutable, so s += c in a loop copies the whole string every time: 1 + 2 + ... + n, O(n²). Collect the pieces in a list, where append is O(1) amortized, and join once, which copies each character once: O(n). In Java, use StringBuilder."
