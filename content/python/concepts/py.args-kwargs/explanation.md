`*args` and `**kwargs` let a function accept **any number** of arguments. One star collects extra positional values into a **tuple**; two stars collect extra keyword values into a **dict**.

Why care: "what are `*args` and `**kwargs`?" is one of the most common Python interview questions, and you will meet them in almost every library.

```python
def total(*nums):
    return sum(nums)

total(1, 2, 3)   # 6     nums is the tuple (1, 2, 3)
total()          # 0     nums is ()
```

**How the call is filled.** Python fills ordinary parameters first, as usual. Whatever positional values are **left over** go into the starred parameter as a tuple. Whatever keyword values have no matching parameter go into the double-starred one as a dict:

```python
def describe(name, *args, **kwargs):
    print(name, args, kwargs)

describe("Ada", 1, 2, city="Oslo", age=36)
# Ada (1, 2) {'city': 'Oslo', 'age': 36}

describe("Bo")
# Bo () {}
```

`"Ada"` fills `name`. The extra positional values 1 and 2 land in `args`. The keywords `city` and `age` match no parameter, so they land in `kwargs` with their names as keys. When nothing is left over you get an empty tuple and an empty dict, never an error.

**The stars matter, not the names.** `args` and `kwargs` are only conventions; `*nums` or `**options` work the same. Stick to the usual names unless a clearer one helps the reader.

**Order in a definition:** ordinary parameters first, then `*args`, then `**kwargs`. `**kwargs` must always be last.

**The reverse, in a call.** The same stars **spread** values out when you call a function. `total(*[1, 2, 3])` passes three separate arguments, and `describe("Ada", **{"city": "Oslo"})` passes `city="Oslo"`. That is how a function can take everything it received and pass it on unchanged: `inner(*args, **kwargs)`. The next lesson covers spreading in detail.

**When to use them.** For truly variable input (`print` takes any number of values) and for passing arguments through to another function. Don't use them to avoid naming parameters: `def book(name, nights)` documents itself; `def book(*args)` does not, and mistakes then go unchecked.

> "`*args` collects extra positional arguments into a tuple, `**kwargs` collects extra keyword arguments into a dict; the names are convention, the stars do the work. Order is normal parameters, `*args`, then `**kwargs`. In a call, `*` and `**` spread a list or dict back out."
