Python frees memory for you. Its main tool is **reference counting**: every object keeps a count of how many references point at it, and when the count reaches zero the object is freed immediately.

This explains when memory is released, and why `del` does not always free an object.

```python
a = [1, 2]
b = a        # the list now has 2 references
del a        # 1 reference left (b): not freed
b = None     # 0 references: freed immediately
```

**How it works.** A **reference** is anything that points at an object: a name, a slot in a list, a value in a dict. Every object keeps a counter of its references.

- Binding a name to an object **adds one** to its count.
- Deleting a name, or pointing it at something else, **subtracts one**.
- When the count reaches **zero**, nothing can reach the object any more, so Python frees it **at once**.

That is why memory is usually returned the moment you stop using something, with no waiting.

**`del` removes a name, not an object.** In the example above, `del a` only removes the name `a`. The list is still alive because `b` refers to it. The object is freed only when its **last** reference goes away.

**Containers.** A list holds references to its items. When a list is freed, it lets go of those references, which can bring the counts of its items to zero too. They are then freed in the same moment.

Reference counting is simple and fast, but it has one blind spot: objects that point at each other can keep each other's counts above zero forever. The next lesson shows how Python handles that.

> "Python counts the references to each object and frees it the moment its count reaches zero. `del` removes a name, not the object; the object goes only when its last reference goes away."
