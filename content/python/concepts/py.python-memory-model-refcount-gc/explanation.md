**Names are references.** A variable is a label bound to an object on the heap; assignment never copies. `b = a` makes two names for one object (`a is b`). Mutating through one name is visible through the other; *rebinding* a name (`a = a + [4]`) only moves that label. For lists, `+=` mutates in place (`__iadd__`), unlike `+`.

**Reference counting.** Every object header has `ob_refcnt`. Binding a name, storing in a container or passing an argument increments it; dropping a reference decrements it. When it reaches **0**, CPython frees the object *immediately* — and deallocating a container decrefs its contents, so frees cascade. `sys.getrefcount(obj)` reports one extra (its own argument).

**Cycles.** Objects that reference each other (`a.other = b; b.other = a`) keep each other's counts ≥ 1 even when nothing else can reach them. Refcounting alone would leak them.

**The cyclic GC** (the `gc` module) tracks container objects and finds unreachable groups:

1. copy each refcount into `gc_refs`;
2. for every reference *between* tracked objects, subtract 1 from the target's `gc_refs`;
3. objects with `gc_refs > 0` are referenced from outside → roots;
4. everything reachable from a root is kept;
5. the rest is garbage: finalizers run (safe since PEP 442), then `tp_clear` breaks the cycles and normal deallocation frees them.

It is **generational**: new objects start in gen 0, which is collected when allocations − deallocations exceed a threshold (CPython 3.12 defaults: `(700, 10, 10)`); survivors are promoted to gens 1 and 2, scanned less often. `gc.disable()` only stops cycle collection — refcounting still frees everything else. (3.13 raised the gen-0 threshold to 2000; 3.14 switched to an incremental collector — check `gc.get_threshold()` on your version.)

**Identity traps.** CPython caches ints −5…256, so `is` appears to work for small numbers but fails for larger ones; since 3.12, `None`/`True`/`False`/small ints are **immortal** (PEP 683). Use `is` only for singletons; use `==` for values.

> Interview sentence: *"CPython frees objects as soon as their reference count drops to zero; a generational cycle collector handles reference cycles by subtracting internal references and keeping only what's reachable from outside."*
