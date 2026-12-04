A sort is **stable** when items that tie on the sort key come out in the same order they went in. Python's `sorted()` and `list.sort()` are always stable.

Why care: stability is what lets you sort by two things, such as "by department, then by age", and "is Python's sort stable?" is a common interview question.

```python
people = [
    {"name": "Ada", "dept": "IT", "age": 36},
    {"name": "Bo",  "dept": "HR", "age": 25},
    {"name": "Cy",  "dept": "IT", "age": 25},
    {"name": "Di",  "dept": "HR", "age": 41},
]
by_dept = sorted(people, key=lambda p: p["dept"])
# Bo, Di (HR), then Ada, Cy (IT)
```

Ada and Cy tie on `"IT"`. Ada came first in the input, so Ada comes first in the output. The same holds for Bo and Di. The sort only moves items when their keys **differ**; it never shuffles ties.

**Multi-key sort, way 1: a tuple key.** Tuples compare item by item: first items first, and only on a tie the second items. So a key that returns a tuple sorts by several fields at once:

```python
sorted(people, key=lambda p: (p["dept"], p["age"]))
# Bo 25, Di 41 (HR), then Cy 25, Ada 36 (IT)
```

For descending order on a number, negate it: `(p["dept"], -p["age"])` gives oldest first within each department.

**Multi-key sort, way 2: sort twice.** Sort by the **less important** key first, then by the **more important** key:

```python
people.sort(key=lambda p: p["age"])    # secondary first
people.sort(key=lambda p: p["dept"])   # primary last
```

The second sort groups by department. Because it is stable, the people inside each department keep the age order from the first sort. This way is handy when one key must be reversed and cannot be negated, such as a string: pass `reverse=True` to just that pass.

**How to check.** Put two items with equal keys in a known order, sort, and confirm their order did not swap. A test like that catches a "sort by date" that silently reorders same-day records.

> "Python's sort is stable: equal keys keep their original order. So sort by several fields with a tuple key like `(dept, age)`, or sort twice, secondary key first and primary key last."
