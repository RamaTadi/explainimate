A **method** is a function that belongs to a value. You call it with a dot: `text.upper()` means "call `upper` on this text". Strings come with many methods; four do most of the everyday work.

**strip() removes whitespace from both ends.** Whitespace means spaces, tabs and newlines. Text typed by users or read from files often has stray spaces:

```python
raw = "  hello  "
print(raw.strip())      # "hello"
```

**split() breaks a string into a list of pieces.** A **list** is an ordered group of values, written in square brackets. With no argument, `split()` cuts on any run of whitespace. Give it a **separator** (the text to cut on) to cut on that instead:

```python
print("red green  blue".split())   # ['red', 'green', 'blue']
print("a,b,c".split(","))          # ['a', 'b', 'c']
```

**join() is the opposite: it glues a list of strings together.** The surprise is which side it goes on: you call it on the **separator**, and pass the list:

```python
words = ["red", "green", "blue"]
print(", ".join(words))    # red, green, blue
print("-".join(words))     # red-green-blue
```

Read `", ".join(words)` as "join these words, with `", "` between them".

**replace(old, new) swaps every occurrence of one piece of text for another:**

```python
print("hello".replace("l", "L"))   # heLLo
```

**None of these change the original string.** Strings are **immutable** (they can never be changed), so every method builds and returns a **new** string. If you want to keep the result, assign it:

```python
name = "  asha "
name.strip()          # result thrown away; name is unchanged
name = name.strip()   # now name refers to "asha"
```

Forgetting to assign is one of the most common beginner bugs with strings.

Methods can be **chained**, each one working on the result of the one before:

```python
print("  Hello World ".strip().lower().split())   # ['hello', 'world']
```

> "String methods like `strip`, `split`, `join` and `replace` never modify the string; they return a new one, because strings are immutable. `split` turns a string into a list, and `separator.join(list)` turns a list back into a string."
