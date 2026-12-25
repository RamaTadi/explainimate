**Problem.** A dictionary maps each person to a team. Turn it around: each team should point to the **list** of its people.

| input | expected output |
|---|---|
| `Mia: data, Omar: web, Li: data, Zoe: app, Raj: web` | `data: [Mia, Li], web: [Omar, Raj], app: [Zoe]` |

```python
def invert(d):
    result = {}
    for key, value in d.items():
        if value not in result:
            result[value] = []
        result[value].append(key)
    return result

teams = {"Mia": "data", "Omar": "web", "Li": "data",
         "Zoe": "app", "Raj": "web"}
print(invert(teams))
# {'data': ['Mia', 'Li'], 'web': ['Omar', 'Raj'], 'app': ['Zoe']}
```

**The idea.** `d.items()` hands out one key and value pair at a time. In the new dictionary the old **value** becomes the key. The first time a value appears, give it an empty list. Then add the old key to that list. Later keys with the same value join the same list.

**Trap: the one-line swap.** This is the answer many people give first:

```python
print({value: key for key, value in teams.items()})
# {'data': 'Li', 'web': 'Raj', 'app': 'Zoe'}
```

A dictionary holds each key only **once**. When `data` comes up a second time, `Li` overwrites `Mia`. Mia and Omar are gone, and there is no error message. The one-line version is fine only when every value is different.

**Shorter version.** A `defaultdict(list)` from the `collections` module creates the empty list for you, so the `if` disappears and `result[value].append(key)` is enough.

**One limit.** The old values become dictionary keys, so they must be **hashable**, which roughly means they can't change: text, numbers and tuples work. A list as a value raises a `TypeError`.

**Cost.** One step per pair: O(n) time and space for n pairs.

> "Several keys can share a value, so I map each value to a list. I loop over the items, create the list the first time I see a value, and append the key. That's O(n), and unlike a plain swap it loses nothing."
