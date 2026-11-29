In Python, a variable is a **name that refers to an object**, not a box that holds a value. Assignment attaches a name to an object. It never copies anything.

This one idea explains most "why did my list change?" bugs. It also underlies argument passing, copying and mutable defaults.

```python
a = []
b = a          # b refers to the same list
a.append(1)
print(b)       # [1]
print(a is b)  # True
```

**How it works.** Python keeps objects on the heap. An object is a value with an identity (`id()`) and a type. A namespace, such as the module's globals, is a dict that maps each name to an object. `a = []` creates a list object, then binds the name `a` to it. `b = a` binds `b` to that same object, so there is one list with two names.

There are two different ways to "change a variable":

- **Mutating** changes the object itself: `a.append(1)`, `a[0] = 5`, `a.x = 2`. Every name and every container slot that refers to it sees the change.
- **Rebinding** points one name at a different object: `a = a + [2]`. Other names keep their old object.

`x += y` does both. It first asks the object to change itself in place, if its type knows how, then rebinds `x` to the result. For a list that is the same object, so aliases see it. For an int, which cannot change, it is a new object. List slots hold references too, so `[row, row]` is two references to one list.

**Rule of thumb:** for each line, ask whether it moves a name or changes an object.

> "Python variables are names bound to objects. Assignment binds a name and never copies. Mutation changes the object, so every alias sees it; rebinding moves only that one name."
