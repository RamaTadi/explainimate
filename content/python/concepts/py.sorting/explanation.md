Python has two ways to sort: `sorted(x)` **builds a new list**, and `x.sort()` **rearranges the list you already have**.

Why care: "`sort()` vs `sorted()`?" is a standard first question, and `nums = nums.sort()` is a classic bug that leaves you holding `None`.

```python
words = ["pear", "fig", "banana", "kiwi"]

new = sorted(words)
print(new)      # ['banana', 'fig', 'kiwi', 'pear']
print(words)    # ['pear', 'fig', 'banana', 'kiwi']   unchanged

words.sort()
print(words)    # ['banana', 'fig', 'kiwi', 'pear']   changed in place
```

**The difference.** `sorted()` works on anything you can loop over (a list, tuple, set, string or dict's keys) and always **returns a new list**. `list.sort()` exists only on lists. It reorders that same list and **returns `None`**, a common Python signal for "I changed the object in place". So `x = words.sort()` sets `x` to `None`.

Choose by intent: keep the original? use `sorted()`. Don't need it? `.sort()` avoids making a second list.

**Sorting by something else: `key=`.** By default items are compared directly: numbers by size, strings alphabetically (capital letters come before lowercase ones). `key=` takes a **function**, and Python calls it once per item to compute a sort value. Items are then ordered by those values, while the items themselves are what you get back.

```python
sorted(words, key=len)                 # ['fig', 'pear', 'kiwi', 'banana']
sorted(words, key=len, reverse=True)   # ['banana', 'pear', 'kiwi', 'fig']
sorted(["b", "A", "c"], key=str.lower) # case-insensitive
```

To sort records by a field, give `key` a small function that pulls the field out. A `lambda` is a one-line unnamed function; `lambda p: p["age"]` means "given `p`, return `p['age']`":

```python
people = [{"name": "Ada", "age": 36}, {"name": "Bo", "age": 25}]
sorted(people, key=lambda p: p["age"])   # Bo first, then Ada
```

`reverse=True` flips the order to largest first. Both `sorted()` and `.sort()` accept `key` and `reverse`.

> "`sorted()` returns a new list from any iterable and leaves the input alone; `list.sort()` sorts in place and returns None. Both take `key=`, a function computing each item's sort value, such as `len` or `lambda p: p['age']`, and `reverse=True`."
