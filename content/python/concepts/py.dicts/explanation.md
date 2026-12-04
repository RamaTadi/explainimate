A **dictionary**, or **dict**, stores **pairs of a key and a value**. You look a value up by its key, like finding a word in a real dictionary to read its meaning. You write it with curly braces and colons: `{"Ada": 36, "Bo": 25}`.

```python
ages = {"Ada": 36, "Bo": 25}
print(ages["Ada"])      # 36
ages["Cy"] = 41         # add a new pair
ages["Bo"] = 26         # same key: replaces the old value
print(ages)             # {'Ada': 36, 'Bo': 26, 'Cy': 41}
print("Ada" in ages)    # True   (in checks keys, not values)
print(ages["Zed"])      # KeyError: 'Zed'
```

**Keys are unique.** Each key appears at most once. Assigning to a key that already exists **replaces** its value instead of adding a second pair. Asking for a key that is not there raises a `KeyError`. Use `del ages["Cy"]` to remove a pair. A dict keeps its pairs in the order you added them.

**Why lookups are fast.** To find a name in a list, Python has to check the items one by one, so a longer list takes longer. A dict does not search. It feeds the key to a **hash function**, which turns it into a number. That number points straight to the slot, like a labelled drawer, where the pair is stored. So `ages["Ada"]` jumps right to the value, and it stays fast whether the dict holds ten pairs or ten million. That speed is the reason dicts are everywhere: counting things, caching results, looking up records by ID.

**Not every value can be a key.** Because the key's hash decides where the pair lives, a key must never change after it goes in; otherwise its drawer would be wrong and the pair would be lost. So keys must be **immutable** values such as strings, numbers or tuples of those. A list cannot be a key: `{[1, 2]: "x"}` raises `TypeError: unhashable type: 'list'`. Use a tuple instead: `{(1, 2): "x"}`. The hashability lesson goes deeper. **Values** have no such rule: they can be anything, including lists and other dicts.

**List or dict?** Use a list when position matters and you go through items in order. Use a dict when you want to **find something by a name or ID**.

> "A dict maps unique, hashable keys to values. Lookup by key uses the key's hash to jump straight to its slot, so it is fast regardless of size. Assigning an existing key overwrites it, a missing key raises KeyError, and mutable objects like lists cannot be keys."
