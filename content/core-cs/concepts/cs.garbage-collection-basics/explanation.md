**Garbage collection** is the language runtime freeing heap memory for you. It frees every object your program can no longer reach, so you never call `free` yourself and cannot leave a dangling pointer.

Why care: "How does garbage collection work?" is a standard follow-up to memory leaks. The key word in a good answer is **reachability**.

**Roots and reachability**

The program can only use an object by following references from somewhere it already holds. Those starting points are the **roots**: local variables in every function call on the stack, global variables, and values held in CPU registers. An object is **reachable** if some chain of references leads to it from a root. Anything else is garbage, because no line of code can ever get to it again.

**Mark and sweep**

The classic tracing collector works in two phases:

1. **Mark**: start at the roots, follow every reference, then every reference from those objects, and so on. Mark each object reached.
2. **Sweep**: walk the heap. Every unmarked object is unreachable, so its memory is reclaimed for new objects.

**Cycles: why counting is not enough**

The other common approach is **reference counting**: each object counts the references pointing at it and is freed the moment that count drops to zero. It is quick and frees memory at once, but it misses cycles:

```python
import gc
class Node: pass
a = Node(); b = Node()
a.other = b; b.other = a   # a and b point at each other
del a, b                   # no variable reaches them now
print(gc.collect() > 0)    # True: the cycle detector found and freed them
```

After `del`, each object still has one reference (from the other), so counting alone keeps both forever. A tracing collector only asks "can the roots reach it?". They cannot, so both are freed. Python uses both: counting for most objects, plus a cycle detector like this one.

**The price**

Tracing must stop or slow the program now and then to walk the live objects. Collectors work hard to keep those pauses short. A garbage collector also cannot fix a "leak" where you keep a reference by mistake (for example, an ever-growing cache): that object is still reachable, so it stays.

> A garbage collector frees objects that are unreachable from the roots (stack variables, globals). Mark-and-sweep marks everything reachable, then frees the rest, which also handles cycles that reference counting misses.
