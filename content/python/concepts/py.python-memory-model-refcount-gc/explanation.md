Python frees memory for you. It uses two mechanisms: **reference counting**, which frees almost everything instantly, and a **garbage collector** for one special case, reference cycles.

This explains when memory is released, why `del` doesn't always free an object, and what the `gc` module is for.

```python
a = [1, 2]
b = a        # the list now has 2 references
del a        # 1 reference left (b): not freed
b = None     # 0 references: freed immediately
```

**Reference counting.** Every object keeps a count of how many references point at it, from names, list slots, dict values and so on. Binding a name to it adds one. Deleting the name, or pointing it elsewhere, subtracts one. When the count reaches **zero**, nothing can use the object any more, so Python frees it at once. Freeing a container also drops its references to its items, so they can be freed too. `del x` removes a name, not an object.

**Cycles.** Two objects that point at each other, like `a.other = b` and `b.other = a`, each keep the other's count at 1 or more. That stays true even after every name pointing at them is gone. Counting alone would never free them.

**The garbage collector** finds these groups. For each object, it subtracts the references that come from inside the group being checked. Objects still referenced from outside are kept, along with everything they can reach. Whatever is left is unreachable, so the collector breaks the cycle and frees it. To keep this cheap, objects are grouped by age, and young objects are checked most often, because most objects die young.

> "Python counts references and frees an object the moment its count hits zero. Objects caught in a cycle never reach zero, so a separate collector finds groups nothing outside can reach and frees them."
