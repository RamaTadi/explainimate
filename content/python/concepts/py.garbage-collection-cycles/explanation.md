Reference counting frees an object when nothing points at it. But sometimes objects point at **each other**, and then counting alone is not enough. Python has a second tool for this case: the **garbage collector**.

```python
class Node:
    pass

a = Node()
b = Node()
a.other = b      # a's object points at b's object
b.other = a      # and b's object points back at a's
del a
del b            # no name can reach either object now
```

**The problem.** After `del a` and `del b`, no name in the program refers to either object, so the program can never use them again. Yet each object is still pointed at by the **other** one, so each count stays at 1. Neither count reaches zero, and reference counting alone would never free them. Two objects pointing at each other like this are called a **reference cycle**.

**The garbage collector** solves this. From time to time it examines groups of objects. For each object in a group, it subtracts the references that come from **inside** the group. If an object's count drops to zero, the only things pointing at it are other members of the group. If **no object in the group is referenced from outside**, the whole group is unreachable. The collector breaks the cycle and frees it.

Objects that are still reachable from a name, directly or through other objects, are always kept.

**What this means in practice.**

- Almost everything is freed instantly by reference counting. The collector only cleans up cycles.
- You rarely need to think about it. Python runs the collector automatically, and the standard `gc` module lets you run it by hand with `gc.collect()`.

> "Reference counting cannot free objects that point at each other, because their counts never reach zero. The garbage collector finds groups that nothing outside can reach and frees them."
