A **dict** stores key–value pairs and finds a value from its key almost instantly, however many keys it holds. It does this with a **hash table**.

Dicts and sets are everywhere in Python. Knowing why they are fast, and why some things can't be keys, is a standard interview topic.

```python
ages = {'ann': 31, 'bob': 25}
ages['bob']          # 25, found without searching
ages[[1, 2]] = 0     # TypeError: unhashable type: 'list'
```

**How it works.** The dict keeps a table of slots. To store a key, Python calls `hash(key)`, which turns the key into a number. It then uses the remainder after dividing by the table size to pick a slot. To look the key up later, it does the same calculation and lands on the same slot. There is no searching, so lookup takes constant time, O(1), on average.

Sometimes two keys pick the same slot. This is a **collision**. The dict then tries other slots, following a fixed rule. It uses `==` to check whether the key in a slot is really the one it wants. To keep collisions rare, the dict **grows** before the table gets crowded and places every key again. That occasional step is slow, but it's rare.

**Keys must be hashable.** A key is filed under its hash once. If the key changed later, its hash would change, and the dict would look in the wrong slot. So mutable types like `list`, `dict` and `set` can't be keys. Use immutable values: numbers, strings, and tuples of those.

Two more facts. A dict remembers the order you added keys. A **set** is the same idea with keys only, so `x in my_set` is fast while `x in my_list` checks every item.

> "A dict is a hash table: it hashes the key to pick a slot, so lookups and inserts are O(1) on average. Collisions try other slots and use == to confirm the key. Keys must be hashable, which in practice means immutable."
