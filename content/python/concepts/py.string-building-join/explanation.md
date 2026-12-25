When you build one big string from many small pieces, collect the pieces in a list and call **`"".join(pieces)`** once. Adding them one at a time with `+=` in a loop can get very slow as the text grows.

```python
words = ["build", "a", "long", "sentence"]

s = ""
for w in words:
    s += w + " "              # slow pattern for big loops

s = " ".join(words)           # build once
print(s)                      # build a long sentence
```

**Why `+=` can be slow.** Strings are **immutable**: once made, they never change. So `s += "d"` cannot add a letter to the end of the old string. Python builds a **new** string, copies every old character into it, adds the new piece, and throws the old string away.

The copying adds up. Building `"abcd"` one letter at a time copies 1, then 2, then 3, then 4 characters: 10 in total for a 4-letter result. With 1,000 pieces it is roughly half a million character copies, and the cost keeps growing much faster than the number of pieces. In terms of growth, the loop is **quadratic**: double the pieces and the work roughly quadruples.

**Why `join` is fast.** `join` looks at all the pieces first, works out the total length, makes one string of exactly that size, and copies each piece into it **once**. The work grows in step with the total length: double the text, double the work.

The separator goes in front of `.join`: `", ".join(["a", "b"])` gives `"a, b"`, and `"".join(...)` glues pieces with nothing between them. Every piece must already be a string, so convert numbers first, for example `"".join(str(n) for n in nums)`.

**Rule of thumb.** A few `+` operations on short strings are fine and easy to read. When you add to a string inside a loop, append the pieces to a list and `join` them at the end. Python sometimes speeds up `+=` on its own, but that is not guaranteed, so do not rely on it.

> "Strings are immutable, so `s += piece` in a loop builds a new string and recopies everything each time, which is quadratic. `''.join(pieces)` sizes the result once and copies each piece once, so it is linear."
