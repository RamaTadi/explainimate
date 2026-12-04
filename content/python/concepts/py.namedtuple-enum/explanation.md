A **namedtuple** is a tuple whose positions also have names. You can read an item as `p.x` instead of `p[0]`.

Why care: plain tuples make code hard to read, because `p[0]` does not say what it holds. "What is a namedtuple, and how is it different from a tuple?" is a common question.

```python
from collections import namedtuple

Point = namedtuple("Point", ["x", "y"])
p = Point(3, 4)

p.x        # 3
p[0]       # 3   the same item
print(p)   # Point(x=3, y=4)
```

**What the line does.** `namedtuple("Point", ["x", "y"])` creates a new type called `Point`. A `Point` is a tuple with two positions, and it knows that position 0 is called `x` and position 1 is called `y`. `p.x` simply means "the item at the position named `x`".

**It is still a tuple.** Everything you know about tuples keeps working:

```python
x, y = p        # unpacking: x is 3, y is 4
len(p)          # 2
p == (3, 4)     # True
```

That includes **immutability**: a tuple cannot be changed after it is created, so neither can a namedtuple.

```python
p.x = 5   # AttributeError: can't set attribute
```

**Plain tuple vs namedtuple.** They hold the same values and behave the same. The namedtuple adds two things for the reader: names for the positions, and a printout that shows those names. Compare:

```python
point = (3, 4)
point[0]          # which one is x again?

p = Point(3, 4)
p.x               # obvious
```

Use a namedtuple for small, fixed records that should not change, such as a point, a colour stored as red, green and blue values, or a row read from a file. Any function that expects a plain tuple still accepts it.

> "A namedtuple is a tuple with named positions: `p.x` and `p[0]` are the same item. It keeps everything a tuple does, including indexing, unpacking and immutability, and makes code and printouts readable."
