A **string** (`str`) is a piece of text: a sequence of characters in order. You write one inside quotes, single or double, both work the same:

```python
word = "python"
other = 'hello'
```

**Each character has a position, called its index.** Counting starts at **0**, not 1. You read one character with square brackets:

```python
word = "python"
print(word[0])     # p   (the first character)
print(word[1])     # y
print(len(word))   # 6   (len gives the number of characters)
print(word[5])     # n   (the last one: index len - 1)
```

Because counting starts at 0, the last index is always one less than the length. Asking for `word[6]` fails with `IndexError: string index out of range`, an error meaning "there is no character at that position".

**Negative indexes count from the end.** `-1` is the last character, `-2` the one before it:

```python
print(word[-1])    # n
print(word[-2])    # o
```

So every character has two addresses: `word[0]` and `word[-6]` are both `"p"`. Negative indexes save you from writing `word[len(word) - 1]`.

**Strings are immutable**: once made, a string can never be changed. You cannot replace one character in place:

```python
word[0] = "P"
# TypeError: 'str' object does not support item assignment
```

To get different text you build a **new** string and point the name at it:

```python
word = "P" + word[1:]   # word[1:] means "from index 1 to the end"
print(word)             # Python
```

(`word[1:]` is **slicing**, which picks out a range of characters; it has its own lesson next.)

Why make strings unchangeable? It makes them safe to share: if two parts of a program use the same text, neither can secretly change it under the other. It also lets Python use strings as dictionary keys.

A quick way to reverse a string, which you will meet in interviews, is the slice `word[::-1]`, which gives `"nohtyp"`.

> "A string is an immutable sequence of characters. You index from 0, negative indexes count from the end, and 'changing' a string really builds a new one."
