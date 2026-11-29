`is` asks whether two names refer to the **same object**; `==` asks whether two objects have the **same value**. In CPython several optimizations make equal values *sometimes* share one object, which is why `is` looks inconsistent. Everything below is a **CPython implementation detail** (checked on CPython 3.12), not a language guarantee.

- **Small-int cache.** At startup CPython creates the 262 int objects −5..256 in a static array. Any operation that produces an int in that range returns the cached object, so `int('256') is int('256')` is `True` but `int('257') is int('257')` is `False`. Since 3.12 these objects are **immortal** (PEP 683): their refcount is pinned (`sys.getrefcount(1)` shows `4294967295` on a 64-bit 3.12 build) and never written.
- **Constant merging.** The compiler stores literals in a code object's `co_consts` and deduplicates equal constants within one compilation. In a script, `a = 257` and `b = 257` share one object (`a is b` → `True`); in the REPL each input is compiled separately (`False`) — unless both are on one line. Constant folding (`256 + 1` → `257`) happens at compile time; arithmetic at runtime creates new large ints.
- **String interning.** Identifiers (variable, attribute and keyword-argument names) and identifier-like string literals (only `[A-Za-z0-9_]`) are interned: one canonical copy in a table. `'hello world'` (with a space) is not; strings built at runtime (`''.join`, file or JSON input) never are automatically.
- **`sys.intern(s)`** returns the canonical copy. It helps when many long-lived duplicate strings are used as dict keys: dict lookup checks `stored_key is key` before comparing characters. In 3.12 interned strings are immortal, so don't intern unbounded input.

```python
a = 257
b = 257
print(a is b)   # True as a script, False as two REPL lines
```

Since 3.8, `x is 257` emits a `SyntaxWarning` (3.12: `"is" with 'int' literal. Did you mean "=="?`).

> `is` tests identity, not value; CPython happens to share small ints (−5..256), merged constants and interned strings, but that is an implementation detail — compare values with `==` and reserve `is` for singletons like `None`.
