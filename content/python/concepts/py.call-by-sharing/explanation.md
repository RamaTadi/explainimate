Python passes arguments **by assignment**. When you call a function, each parameter becomes a new name for the object the caller passed. Nothing is copied. This model is called **call-by-sharing**.

It explains why some functions change your data and others can't, and it answers a classic interview question: "by value or by reference?"

```python
def add(lst):
    lst.append(4)      # mutates the shared list

def reset(lst):
    lst = []           # rebinds the local name only

nums = [1, 2, 3]
add(nums)
reset(nums)
print(nums)            # [1, 2, 3, 4]
```

**How it works.** A call creates a new **frame**, the function's own namespace. It then binds each parameter in that frame to the argument's object, exactly like `lst = nums`. Now two names in two frames refer to one object.

- **Mutating** the object, as in `lst.append(4)`, changes the one shared object, so the caller sees it.
- **Rebinding** the parameter, as in `lst = []`, moves only the local name. The caller's name lives in another frame and is untouched.

Ints and strings are passed the same way. Inside `def inc(n)`, `n is k` is `True` until `n += 1`. That line builds a new int and rebinds the local `n`. Immutable objects only *look* passed by value because nothing can mutate them.

**Rule of thumb:** a function should either mutate its argument and return `None`, like `list.sort()`, or leave it alone and return a new object, like `sorted()`. If you must not change the caller's data, copy it first: `items = list(items)`.

> "Python passes arguments by assignment: the parameter is a new name bound to the caller's object. Mutating it is visible to the caller; rebinding the parameter is not. It is the same for every type."
