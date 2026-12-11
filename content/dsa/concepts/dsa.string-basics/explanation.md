A **string** is a sequence of characters, such as letters, digits, spaces and symbols. It is stored much like an array: the characters sit side by side, each at an index starting from 0.

Strings are in almost every coding interview. Two facts decide how fast your string code runs: reading a character is cheap, and "changing" a string is not.

```python
s = "cat"
print(s[0], s[-1], len(s))   # c t 3   (s[-1] is the last character)
s[0] = "b"                   # TypeError: 'str' object does not support item assignment
t = s
s = "b" + s[1:]              # build a NEW string
print(s, t)                  # bat cat
```

**Indexing is O(1).** Because the characters are stored side by side, `s[i]` jumps straight to position i, exactly like an array. `len(s)` is also O(1).

**Strings are immutable.** **Immutable** means the string can never be changed after it is created. In Python and Java there is no way to overwrite a character in place; trying `s[0] = "b"` is an error.

**So every "change" makes a new string.** `"b" + s[1:]` creates a fresh string and copies the characters into it. The name `s` is then pointed at the new string. The old `"cat"` is untouched, which is why `t` still prints `cat`. The same happens with `s.upper()`, `s.replace(...)` and `s + "!"`: each returns a new string. Building a string of length n means copying n characters: **O(n)**.

**Why design it this way?** Because nobody can change a string, it is safe to share: two names, or two threads, can use the same string without surprises. Its hash, the number a hash map files it under, never changes, so strings make reliable dictionary keys.

**The cost to watch for.** Repeatedly adding to a string in a loop, `s += c`, builds a new, longer string every time, copying everything so far. That adds up to O(n²). The lesson on building strings shows the fix: collect the pieces in a list and join them once.

> "A string is an array of characters, so s[i] is O(1). In Python and Java strings are immutable: every change builds a new string in O(n) and rebinds the name. That makes them safe to share and to use as hash keys, but building one with += in a loop costs O(n²)."
