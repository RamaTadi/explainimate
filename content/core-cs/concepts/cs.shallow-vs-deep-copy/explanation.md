A **shallow copy** creates a new object but fills it with references to the *same* inner objects. A **deep copy** creates a new object and also copies everything inside it, all the way down.

Why care: "Shallow vs deep copy?" is a common fresher question, and mixing them up causes a classic bug: you edit "the copy" and the original changes too.

First, a **reference** is a link from a name or a field to an object. Two references can point at one object, and a change made through either is seen through both.

```python
import copy

class Playlist:
    def __init__(self, name, songs):
        self.name = name
        self.songs = songs            # a field holding a list

p1 = Playlist("mix", ["intro"])

p2 = copy.copy(p1)                    # shallow copy
p2.songs.append("solo")
print(p1.songs)    # ['intro', 'solo']   original changed!

p3 = copy.deepcopy(p1)                # deep copy
p3.songs.append("outro")
print(p1.songs)    # ['intro', 'solo']   original safe
```

What happened:

- `copy.copy(p1)` built a **new** `Playlist` object. But it copied the `songs` field as a reference, so `p2.songs` and `p1.songs` point to the **same list**. Appending through `p2` changes the list `p1` also sees.
- `copy.deepcopy(p1)` built a new `Playlist` **and** a new list with the same items. `p3` shares nothing that can change, so editing it leaves `p1` alone.

Plain assignment, `p4 = p1`, copies nothing at all. It just adds a second name for the same object.

When to use which:

- **Shallow** is fast and fine when the inner objects are never changed, or when sharing them is what you want.
- **Deep** is safer when the copy will be edited independently, but it costs more time and memory because it duplicates every nested object.

Java and other languages have the same split: a default clone usually copies references (shallow), and you write extra code to copy nested objects (deep).

> A shallow copy duplicates the outer object but shares the inner objects by reference, so changes to nested data show up in both. A deep copy recursively duplicates everything, making the copy fully independent at the cost of more time and memory.
