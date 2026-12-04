Every object in a running Python program has an **identity**: a number that tells it apart from every other object alive at that moment. `id(x)` returns the identity of the object the name `x` refers to.

Why care: `id()` lets you see whether two names share one object, and "what does `id()` return, and when are two ids equal?" is a common question.

```python
nums = [1, 2]
before = id(nums)

nums.append(3)            # change the list in place
print(id(nums) == before) # True   same object

nums = [1, 2, 3]          # build a new list, move the name
print(id(nums) == before) # False  different object
```

**The tag belongs to the object, not to the name.** Picture the identity as a tag stamped on the object when it is created. It never changes while the object exists. A name is only a label pointing at an object, so `id(nums)` reads the tag of whatever object `nums` points at right now.

**Changing vs rebinding.**
- `nums.append(3)` changes the object itself. Same object, so same tag.
- `nums = [1, 2, 3]` builds a new object and moves the label `nums` onto it. That is called **rebinding**. New object, new tag. The old list is no longer reachable, so Python frees it.

**Numbers and strings.** These can never be changed in place, so any "change" makes a new object. After `x = 10` and then `x = x + 1`, `x` points at a different object with a different id.

**When are two ids equal?** For two objects alive at the same time, `id(a) == id(b)` exactly when they are the same object, which is what `a is b` checks. After an object is freed, its number may be given to a new object, so never store an id to recognise an object later.

**How to use it.** `id()` is a debugging tool. If changing one variable unexpectedly changes another, print both ids: equal ids mean the two names share one object. In everyday code write `a is b` instead of comparing ids.

> "`id(x)` returns the identity of the object `x` refers to: constant for the object's lifetime and unique among live objects, so `id(a) == id(b)` means `a is b`. Mutating keeps the id; rebinding the name to a new object changes it."
