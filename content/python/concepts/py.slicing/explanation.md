**Slicing** picks out a range of items from a sequence, such as a string, and gives you a new sequence. You write `s[start:stop]`:

```python
s = "python"
print(s[0:3])    # pyt
print(s[2:5])    # tho
```

**The stop index is not included.** `s[0:3]` takes indexes 0, 1 and 2, and stops *before* 3. A handy way to see it: imagine the indexes sit on the gaps *between* characters, and the slice is everything between the two gaps. A nice result: `s[0:3]` has exactly `3 - 0 = 3` characters.

**Leave out a number to mean "from the edge".** No start means "from the beginning"; no stop means "to the end":

```python
print(s[:2])     # py      (first two)
print(s[2:])     # thon    (everything from index 2)
print(s[-3:])    # hon     (last three: negative counts from the end)
print(s[:])      # python  (the whole thing)
```

**A third number is the step**: `s[start:stop:step]` takes every step-th item.

```python
print(s[::2])    # pto     (indexes 0, 2, 4)
```

**A negative step walks backwards.** With start and stop left out, `[::-1]` walks from the last item to the first, which reverses the sequence:

```python
print(s[::-1])   # nohtyp
```

That is the standard Python way to reverse a string, and a favourite interview question.

**Slices are forgiving.** A plain index past the end is an error (`s[10]` raises an `IndexError`), but a slice past the end just stops at the edge: `s[1:100]` is `"ython"`. A slice that selects nothing, like `s[4:1]`, gives an empty result instead of failing.

**Slicing always builds a new object.** The original is untouched. The same syntax works on every sequence type, including lists, so `nums[1:3]` gives a new list of two items and `nums[:]` gives a full copy of a list.

> "`seq[start:stop:step]` returns a new sequence from start up to but not including stop. Missing values default to the edges, negative indexes count from the end, a negative step walks backwards, so `[::-1]` reverses, and out-of-range slices never raise."
