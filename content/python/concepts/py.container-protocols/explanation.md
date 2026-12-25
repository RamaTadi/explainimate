`len(x)`, `x[0]` and `"a" in x` are not magic that only lists get. Python turns each one into a call to a **special method** (also called a dunder method, for the double underscores) on the object. Give your class those methods, and its objects work with the same syntax.

Why care: "How do you make your class work with `len()` and `[]`?" is a common question, and it shows you understand how Python's syntax works.

A plain class does not support them:

```python
class Playlist:
    def __init__(self, songs):
        self.songs = songs

p = Playlist(["Hey", "Yo", "Ok"])
len(p)   # TypeError: object of type 'Playlist' has no len()
```

Add three methods:

```python
class Playlist:
    def __init__(self, songs):
        self.songs = songs
    def __len__(self):
        return len(self.songs)
    def __getitem__(self, i):
        return self.songs[i]
    def __contains__(self, song):
        return song in self.songs

p = Playlist(["Hey", "Yo", "Ok"])
len(p)       # 3
p[0]         # 'Hey'
"Yo" in p    # True
```

**What Python does.** Each piece of syntax is routed to one method:

- `len(p)` calls `p.__len__()`, which must return a whole number of zero or more.
- `p[0]` calls `p.__getitem__(0)`. The index is passed through, so `p[-1]` and `p[0:2]` work as well, because our method hands them to the list.
- `"Yo" in p` calls `p.__contains__("Yo")`, which returns `True` or `False`.

A set of methods that makes an object behave a certain way is called a **protocol**. These three are the **container protocol**: they make an object act like a collection.

**The bigger idea.** Python cares about what an object can *do*, not what type it is. `len` does not check "is this a list?"; it only asks "does this object have `__len__`?". That is why your own class can sit next to lists and dicts and work with the same built-ins. Keep each method honest: return what the built-in promises, such as a count from `__len__`.

> "`len(obj)`, `obj[i]` and `x in obj` call `__len__`, `__getitem__` and `__contains__`. Defining them makes a custom class behave like a built-in container, because Python checks for the methods, not the type."
