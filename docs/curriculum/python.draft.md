# Python curriculum draft (prefix `py`)

Row format: `id | title | level | prereqs | anim | question seeds (F/M/S) | maps to existing`.
Existing 20 bundled lessons keep their IDs. Where a bundled lesson is "split", the old ID stays as ONE of the atomic concepts (the one it most closely matches) and the rest are new IDs; nothing is dropped or renamed. Existing question IDs (py.q.*) are all kept; they are listed in "maps to existing" as `q:`.

## Audience & scope
- Serves a complete beginner who has never programmed, up to a 2-8 year engineer facing Python interviews (fresher "difference between X and Y", mid-level internals, a few senior topics).
- Core language, built-in data structures, functions, OOP, errors, files/modules, iteration/generators, decorators, concurrency and the runtime model (GIL, memory, GC) are in.
- Deliberately out: web frameworks, data-science libraries, packaging/publishing, Python-version history, C-level internals, rarely used stdlib. Pure DSA problems belong to the DSA domain (only the Python-specific tools such as `collections` and `heapq` are here).
- Domain is large and naturally layered, so it lands near the top of the 80-140 range.

## Learning path
- M1 First programs: values, variables, basic types, input/output.
- M2 Text and numbers: strings, numbers, conversions, formatting.
- M3 Making decisions and repeating: conditions and loops.
- M4 Built-in collections: lists, tuples, dicts, sets and how to use them well.
- M5 Functions: defining, passing arguments, scope, lambda, recursion.
- M6 The object model: names, identity, mutability, copying (the root of most "gotcha" questions).
- M7 Comprehensions and iteration: comprehensions, iterators, generators.
- M8 Errors and debugging: exceptions, handling, raising, reading tracebacks.
- M9 Files, modules and environments: files, `with`, imports, packages, pip, venv.
- M10 Object-oriented Python: classes, inheritance, special methods, dataclasses.
- M11 Functions as values: closures, decorators, functools.
- M12 Memory and the runtime: reference counting, garbage collection, how Python runs code.
- M13 Concurrency: GIL, threads, processes, asyncio.
- M14 Deep internals and tooling: dict/list internals, descriptors, slots, metaclasses, testing, typing.

## Concepts

### M1 First programs
| id | title | lvl | prereqs | anim | question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.what-is-python | What Python is and how a program runs | B | — | yes | What is an interpreted language? (F); Is Python compiled or interpreted? (F) | — |
| py.variables | Variables and assignment | B | py.what-is-python | yes | What is a variable in Python? (F); How do you assign multiple variables in one line? (F) | — |
| py.data-types-overview | Built-in data types at a glance | B | py.variables | no | What are Python's built-in data types? (F); How do you check a type? (F) | — |
| py.print-and-input | print() and input() | B | py.variables | no | How do you read user input and why is it always a string? (F) | — |
| py.operators | Arithmetic, comparison and logical operators | B | py.variables | no | Difference between `/` and `//`? (F); What does `%` do? (F); `and`/`or` vs `&`/`|`? (M) | — |
| py.comments-and-indentation | Comments, indentation and code blocks | B | py.what-is-python | no | Why does Python use indentation? (F) | — |
| py.none | None and "no value" | B | py.variables | no | What is `None`? (F); `None` vs 0 vs empty string? (F) | — |
| py.type-conversion | Converting between types | B | py.data-types-overview | no | How do you convert a string to an int, and what if it fails? (F) | — |

### M2 Text and numbers
| id | title | lvl | prereqs | anim | question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.numbers | int, float and complex | B | py.data-types-overview | no | What number types does Python have? (F); Does int overflow in Python? (M) | — |
| py.float-precision | Why 0.1 + 0.2 != 0.3 | I | py.numbers | yes | Why does `0.1 + 0.2 == 0.3` print False? (F); How do you compare floats safely? (M) | — |
| py.strings | Strings and indexing | B | py.data-types-overview | yes | Are strings mutable? (F); How do you reverse a string? (F) | — |
| py.slicing | Slicing sequences | B | py.strings | yes | What does `a[::-1]` do? (F); Does slicing copy? (M) | — |
| py.string-methods | Common string methods (split, join, strip, replace) | B | py.strings | no | How do you join a list into a string? (F); `split` vs `rsplit`? (M) | — |
| py.f-strings | f-strings and formatting | B | py.strings | no | Ways to format a string? (F); `%` vs `format` vs f-string? (F) | — |
| py.booleans-and-truthiness | Booleans and truthiness | B | py.operators | yes | What values are falsy? (F); Is `[]` equal to False? (F) | — |
| py.short-circuit | Short-circuit evaluation | I | py.booleans-and-truthiness | yes | What does `x or 5` return? (M); What does `and` return? (M) | — |

### M3 Making decisions and repeating
| id | title | lvl | prereqs | anim | question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.conditionals | if / elif / else | B | py.booleans-and-truthiness | yes | Does Python have a switch statement? (F) | — |
| py.for-loops | for loops and range() | B | py.conditionals | yes | `range(5)` vs `range(1,5)`? (F); Is range a list? (M) | — |
| py.while-loops | while loops | B | py.conditionals | yes | `for` vs `while`: when to use which? (F) | — |
| py.break-continue-else | break, continue, pass and loop-else | B | py.for-loops | yes | `break` vs `continue` vs `pass`? (F); What does `else` on a loop do? (M) | — |
| py.enumerate-zip | enumerate and zip | B | py.for-loops | yes | How do you loop with index and value? (F); What does zip do with unequal lengths? (M) | — |
| py.nested-loops | Nested loops and loop patterns | B | py.for-loops | yes | Print a number pyramid (F); FizzBuzz (F) | — |
| py.match-statement | Structural pattern matching (match/case) | A | py.conditionals, py.tuples | no | Python's version of switch? (M) | — |

### M4 Built-in collections
| id | title | lvl | prereqs | anim | question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.lists | Lists | B | py.for-loops, py.slicing | yes | What is a list? (F); Can a list hold mixed types? (F) | — |
| py.list-methods | List methods: append, extend, insert, remove, pop | B | py.lists | yes | `append` vs `extend`? (F); `remove` vs `pop` vs `del`? (F) | — |
| py.tuples | Tuples | B | py.lists | no | What is a tuple, how make a one-item tuple? (F) | q:py.q.list-vs-tuple |
| py.unpacking | Unpacking and swapping values | B | py.tuples | yes | Swap two variables without a temp? (F); What does `*rest` do? (M) | — |
| py.dicts | Dictionaries | B | py.lists | yes | What is a dict? (F); Can a list be a key? (F) | — |
| py.dict-methods | Dict methods: get, items, update, setdefault | B | py.dicts | no | `d[k]` vs `d.get(k)`? (F); How to merge two dicts? (F); How to loop over a dict? (F) | — |
| py.sets | Sets and set operations | B | py.dicts | yes | Set vs list? (F); How to remove duplicates keeping order? (M) | — |
| py.hashability | Hashable keys: why lists can't be dict keys | I | py.dicts, py.mutability-and-immutability | yes | Why must dict keys be hashable? (F); What does hashable mean? (M) | — |
| py.sorting | sorted(), list.sort() and key= | B | py.lists | yes | `sort()` vs `sorted()`? (F); Sort a list of dicts by a field (M) | — |
| py.membership-and-search | in, index and count | B | py.lists, py.sets | no | Why is `x in set` faster than `x in list`? (F) | — |
| py.collections-counter-defaultdict | Counter and defaultdict | I | py.dict-methods | yes | Count word frequency (F); What is `defaultdict`? (M) | — |
| py.deque-and-heapq | deque and heapq | I | py.lists | yes | List vs deque for a queue? (M); What is a heap? (M) | — |
| py.any-all-sum | any, all, sum, min, max | B | py.lists | no | What do `any` and `all` return on an empty list? (M) | — |
| py.copying-collections-basics | Making a copy of a list or dict | B | py.lists, py.dicts | yes | `b = a` vs `b = a.copy()`? (F) | — |

### M5 Functions
| id | title | lvl | prereqs | anim | question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.functions | Defining and calling functions | B | py.conditionals | yes | What is a function and why use one? (F); What does a function without `return` give back? (F) | — |
| py.return-values | return, multiple return values | B | py.functions, py.tuples | no | `print` vs `return`? (F); How return two values? (F) | — |
| py.parameters-arguments | Parameters vs arguments, positional vs keyword | B | py.functions | yes | Parameter vs argument? (F); Ways of passing arguments? (F) | — |
| py.default-arguments | Default parameter values | B | py.parameters-arguments | no | What are default arguments? (F) | — |
| py.mutable-default-args | The mutable default argument trap | I | py.default-arguments, py.mutability-and-immutability | yes | What is wrong with `def f(x=[])`? (F); How fix it? (F) | py.mutable-default-args (keep as-is) |
| py.args-kwargs | *args and **kwargs | B | py.parameters-arguments, py.dicts | yes | What are `*args` and `**kwargs`? (F); Order of parameters in a def? (M) | — |
| py.arg-unpacking-in-calls | Unpacking with * and ** in calls; keyword-only args | I | py.args-kwargs | no | What does `f(*lst)` do? (M); What is `*` alone in a signature? (S) | — |
| py.lambda | lambda functions | B | py.functions | no | What is a lambda, when use it? (F); lambda vs def? (F) | — |
| py.map-filter-reduce | map, filter and reduce | I | py.lambda, py.iterators | yes | map vs list comprehension? (F); What does reduce do? (M) | — |
| py.scope-basics | Local and global scope, global keyword | B | py.functions | yes | Local vs global variable? (F); What does `global` do? (F) | — |
| py.legb-scope | LEGB rule and nonlocal | I | py.scope-basics | yes | What is LEGB? (M); What does `nonlocal` do? (M) | py.legb-scope (keep as-is) |
| py.recursion | Recursion | B | py.functions | yes | What is recursion, base case? (F); Recursion depth limit? (M) | — |
| py.docstrings-type-hints | Docstrings and type hints | B | py.functions | no | Are type hints enforced? (F); What is a docstring? (F) | — |
| py.first-class-functions | Functions are objects | I | py.functions | yes | Can you pass a function as an argument? (F); What is a higher-order function? (M) | — |
| py.built-in-functions | Everyday built-ins: len, abs, round, isinstance | B | py.functions | no | `isinstance` vs `type()`? (M) | — |

### M6 The object model
| id | title | lvl | prereqs | anim | question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.names-objects-and-binding | Names, objects and binding | B | py.variables | yes | What happens at `a = b`? (F); Is Python pass by value or reference? (F) | py.names-objects-and-binding (keep as-is) |
| py.identity-id | id() and object identity | I | py.names-objects-and-binding | yes | What does `id()` return? (F) | — |
| py.is-vs-equals | `is` vs `==` | B | py.identity-id | yes | `is` vs `==`? (F); Why is `a is b` sometimes True for small ints? (M) | q:py.q.is-vs-equals |
| py.mutability-and-immutability | Mutable vs immutable types | B | py.names-objects-and-binding | yes | Mutable vs immutable with examples? (F); Why are strings immutable? (F) | py.mutability-and-immutability (keep as-is) |
| py.call-by-sharing | How arguments are passed (call by sharing) | I | py.mutability-and-immutability, py.parameters-arguments | yes | Is Python call by value or by reference? (F); Does modifying a list inside a function affect the caller? (F) | py.call-by-sharing (keep as-is) |
| py.aliasing | Aliasing: two names, one object | B | py.names-objects-and-binding | yes | Why did changing `b` change `a`? (F) | — |
| py.shallow-vs-deep-copy | Shallow vs deep copy | I | py.aliasing, py.copying-collections-basics | yes | `copy` vs `deepcopy`? (F); When does shallow copy fail? (M) | py.shallow-vs-deep-copy (keep as-is); q:py.q.shallow-vs-deep-copy |
| py.interning-and-caching | Small-int and string interning | A | py.is-vs-equals | yes | Why `256 is 256` True but `257 is 257` can be False? (M) | py.interning-and-caching (keep as-is) |
| py.tuple-immutability-gotcha | Tuples hold mutable items; `+=` on a tuple | A | py.tuples, py.mutability-and-immutability | yes | What happens with `t = ([1],); t[0].append(2)`? (M) | — |

### M7 Comprehensions and iteration
| id | title | lvl | prereqs | anim | question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.list-comprehensions | List comprehensions | B | py.for-loops, py.lists | yes | What is a list comprehension? (F); Comprehension vs for loop? (F) | — |
| py.dict-set-comprehensions | Dict and set comprehensions | I | py.list-comprehensions, py.dicts | no | How build a dict with a comprehension? (F) | — |
| py.iterables-iterators | Iterable vs iterator | I | py.for-loops | yes | Iterable vs iterator? (F); What does `for` do under the hood? (M) | partial split of py.generators-and-iteration-protocol |
| py.iterators | Writing an iterator (__iter__ / __next__) | I | py.iterables-iterators, py.classes | yes | How make a class iterable? (M) | partial split of py.generators-and-iteration-protocol |
| py.generators-and-iteration-protocol | Generators and yield | I | py.iterables-iterators, py.functions | yes | What is a generator? (F); `yield` vs `return`? (F) | py.generators-and-iteration-protocol (keep as-is, narrowed to yield) |
| py.generator-expressions | Generator expressions | I | py.generators-and-iteration-protocol, py.list-comprehensions | yes | Generator vs list comprehension? (F); When to prefer a generator? (M) | q:py.q.generator-vs-list |
| py.itertools-basics | itertools: chain, islice, groupby, product | A | py.generator-expressions | yes | How take the first n items of an infinite generator? (M) | — |
| py.generator-send-yield-from | send() and yield from | A | py.generators-and-iteration-protocol | yes | What does `yield from` do? (S) | — |

### M8 Errors and debugging
| id | title | lvl | prereqs | anim | question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.exceptions-intro | What exceptions are; reading a traceback | B | py.functions | yes | What is an exception? (F); Syntax error vs exception? (F) | — |
| py.try-except | try / except | B | py.exceptions-intro | yes | How handle division by zero? (F); Why not use bare `except:`? (F) | — |
| py.try-else-finally | else and finally | B | py.try-except | yes | What is `finally` for? (F); Does `finally` run after `return`? (M) | — |
| py.raise-exceptions | raise and exception chaining | I | py.try-except | no | `raise` vs `raise e`? (M); How re-raise? (M) | — |
| py.custom-exceptions | Custom exceptions | I | py.raise-exceptions, py.inheritance | no | How create a custom exception? (F) | — |
| py.exception-hierarchy | Exception hierarchy: Exception vs BaseException | I | py.try-except, py.inheritance | no | What is the base class of exceptions? (M); Why catch `Exception` not `BaseException`? (S) | — |
| py.eafp-vs-lbyl | EAFP vs LBYL | I | py.try-except | no | Look before you leap vs ask forgiveness? (M) | — |
| py.assert-and-debugging | assert, print debugging and pdb | I | py.exceptions-intro | no | What does `assert` do? (F); How do you debug Python? (F) | — |
| py.logging-basics | logging vs print | I | py.try-except | no | Why use `logging` instead of `print`? (F); Log levels? (M) | — |

### M9 Files, modules and environments
| id | title | lvl | prereqs | anim | question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.file-handling | Reading and writing files | B | py.strings, py.try-except | yes | How read a file line by line? (F); Modes `r`, `w`, `a`? (F) | — |
| py.context-managers | The with statement | B | py.file-handling | yes | Why use `with open`? (F) | py.context-managers (keep as-is, narrowed to `with`) |
| py.context-manager-protocol | Writing a context manager (__enter__/__exit__, contextlib) | A | py.context-managers, py.classes | yes | How write your own context manager? (M) | — |
| py.json-csv | Working with JSON and CSV | I | py.file-handling, py.dicts | no | `json.load` vs `json.loads`? (F) | — |
| py.pathlib-os | Paths: pathlib and os | I | py.file-handling | no | `os.path` vs `pathlib`? (M) | — |
| py.modules-imports | Modules and import | B | py.functions | yes | What is a module? (F); `import x` vs `from x import y`? (F) | — |
| py.packages | Packages and __init__.py | I | py.modules-imports | no | Module vs package? (F) | — |
| py.name-main | `if __name__ == "__main__"` | B | py.modules-imports | no | Why use `__name__ == "__main__"`? (F) | — |
| py.pip-venv | pip and virtual environments | B | py.modules-imports | no | What is a virtual environment, why? (F); What is `requirements.txt`? (F) | — |
| py.circular-imports | Import caching and circular imports | A | py.modules-imports | yes | What is a circular import and how fix it? (M) | — |

### M10 Object-oriented Python
| id | title | lvl | prereqs | anim | question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.classes | Classes and objects | B | py.functions, py.dicts | yes | Class vs object? (F); What is OOP? (F) | — |
| py.init-and-self | __init__ and self | B | py.classes | yes | What is `__init__`? (F); What is `self`? (F); Is `__init__` a constructor? (M) | — |
| py.instance-vs-class-attributes | Instance vs class attributes | B | py.init-and-self | yes | Class vs instance variable? (F); Why does changing a class attribute affect all objects? (M) | — |
| py.method-types | Instance, class and static methods | I | py.instance-vs-class-attributes | yes | `@classmethod` vs `@staticmethod`? (F); When use `cls`? (M) | — |
| py.inheritance | Inheritance and method overriding | B | py.init-and-self | yes | What is inheritance? (F); Types of inheritance? (F) | — |
| py.super | super() | I | py.inheritance | yes | What does `super()` do? (F); Why call `super().__init__`? (F) | — |
| py.polymorphism | Polymorphism and duck typing | I | py.inheritance | yes | What is polymorphism? (F); What is duck typing? (F) | — |
| py.encapsulation | Encapsulation and _private / __mangled names | I | py.init-and-self | no | Does Python have private variables? (F); `_x` vs `__x`? (F) | — |
| py.properties | @property getters and setters | I | py.encapsulation | yes | What is `@property`? (F) | — |
| py.dunder-str-repr | __str__ vs __repr__ | I | py.init-and-self | no | `__str__` vs `__repr__`? (F) | — |
| py.dunder-methods | Special methods and operator overloading | I | py.dunder-str-repr | yes | What are dunder methods? (F); How make `+` work for your class? (M) | — |
| py.eq-and-hash | __eq__ and __hash__ | A | py.dunder-methods, py.hashability | yes | Why define `__hash__` with `__eq__`? (M) | — |
| py.abstract-classes | Abstract base classes | I | py.inheritance | no | What is an abstract class, how make one? (F) | — |
| py.composition-vs-inheritance | Composition vs inheritance | I | py.inheritance | yes | Has-a vs is-a? (M); Prefer composition? (S) | — |
| py.dataclasses | dataclasses | I | py.init-and-self, py.dunder-str-repr | no | What is a `dataclass`? (M); dataclass vs normal class vs namedtuple? (M) | — |
| py.namedtuple-enum | namedtuple and Enum | I | py.tuples, py.classes | no | What is `namedtuple`? (F); When use `Enum`? (M) | — |
| py.mro-c3 | Multiple inheritance and the MRO | A | py.super | yes | What is the MRO? (M); What is the diamond problem? (M) | py.mro-c3 (keep as-is) |
| py.mixins | Mixins | A | py.mro-c3 | no | What is a mixin? (S) | — |
| py.new-vs-init | __new__ vs __init__ | A | py.init-and-self | yes | `__new__` vs `__init__`? (M); Implement a singleton (M) | — |
| py.everything-is-an-object | Everything is an object; type and class | I | py.classes | yes | What does "everything is an object" mean? (F); What is `type(x)`? (M) | — |

### M11 Functions as values: closures, decorators, functools
| id | title | lvl | prereqs | anim | question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.closures | Closures | I | py.legb-scope, py.first-class-functions | yes | What is a closure? (M) | split from py.decorators-and-closures |
| py.decorators-and-closures | Decorators | I | py.closures | yes | What is a decorator? (F); Write a timing decorator (M) | py.decorators-and-closures (keep as-is, narrowed to decorators; closure basics move to py.closures) |
| py.decorators-with-arguments | Decorators with arguments; functools.wraps | I | py.decorators-and-closures | yes | Why use `functools.wraps`? (M); How write a decorator that takes arguments? (M) | — |
| py.builtin-decorators | @property, @staticmethod, @lru_cache in use | I | py.decorators-and-closures | no | What does `@lru_cache` do? (M) | — |
| py.late-binding-closures | Late binding in closures | A | py.closures | yes | Why do all my lambdas in a loop return the same value? (M) | py.late-binding-closures (keep as-is) |
| py.functools-partial | functools.partial | I | py.first-class-functions | no | What is `partial`? (M) | — |
| py.memoization | Memoization and caching | I | py.recursion, py.builtin-decorators | yes | How speed up recursive Fibonacci? (M) | — |

### M12 Memory and the runtime
| id | title | lvl | prereqs | anim | question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.memory-management-intro | How Python manages memory | I | py.names-objects-and-binding | yes | How does Python manage memory? (F); What is a private heap? (M) | partial split of py.python-memory-model-refcount-gc |
| py.python-memory-model-refcount-gc | Reference counting | I | py.memory-management-intro | yes | What is reference counting? (M); When is an object freed? (M) | py.python-memory-model-refcount-gc (keep as-is, narrowed to refcount) |
| py.garbage-collection-cycles | Garbage collector and reference cycles | A | py.python-memory-model-refcount-gc | yes | What is garbage collection in Python? (F); How are cycles handled? (M) | split from py.python-memory-model-refcount-gc |
| py.bytecode-and-pyc | Source to bytecode to execution | I | py.what-is-python | yes | What are `.pyc` files? (F); What is the Python virtual machine? (M) | — |
| py.python-implementations | CPython vs other interpreters | A | py.bytecode-and-pyc | no | What is CPython? (F); CPython vs PyPy? (M) | — |

### M13 Concurrency
| id | title | lvl | prereqs | anim | question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.concurrency-basics | Concurrency vs parallelism; CPU-bound vs I/O-bound | I | py.functions | yes | Concurrency vs parallelism? (F); I/O-bound vs CPU-bound? (M) | — |
| py.gil | The GIL | I | py.concurrency-basics, py.python-memory-model-refcount-gc | yes | What is the GIL? (F); Why does Python have a GIL? (M); Does the GIL make code thread-safe? (S) | py.gil (keep as-is) |
| py.threading-basics | Threads with threading | I | py.gil | yes | How create a thread? (F); When do threads help in Python? (M) | — |
| py.race-conditions-locks | Race conditions and locks | I | py.threading-basics | yes | What is a race condition? (M); Lock vs RLock? (S) | — |
| py.multiprocessing-basics | Processes with multiprocessing | I | py.gil | yes | Threads vs processes in Python? (F); How bypass the GIL? (M) | q:py.q.threads-vs-processes |
| py.concurrent-futures | ThreadPoolExecutor and ProcessPoolExecutor | I | py.threading-basics, py.multiprocessing-basics | no | What is a thread pool? (M) | — |
| py.asyncio-event-loop | The asyncio event loop | A | py.generators-and-iteration-protocol, py.concurrency-basics | yes | What is asyncio? (M); Event loop? (M) | py.asyncio-event-loop (keep as-is) |
| py.async-await | async def, await and gather | I | py.asyncio-event-loop | yes | `async` vs threads? (M); What does `await` do? (M) | — |

### M14 Deep internals and tooling
| id | title | lvl | prereqs | anim | question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.dict-internals | How dicts work (hash tables) | A | py.hashability | yes | How does a dict work internally? (M); Are dicts ordered? (M) | py.dict-internals (keep as-is) |
| py.list-internals | How lists work (dynamic arrays) | A | py.lists | yes | Why is `append` amortised O(1)? (M); List vs linked list? (M) | py.list-internals (keep as-is) |
| py.time-complexity-builtins | Time complexity of list, dict and set operations | I | py.list-internals, py.dict-internals | no | Complexity of `in` on list vs set? (F); `list.insert(0, x)`? (M) | — |
| py.descriptors | Descriptors | A | py.properties, py.dunder-methods | yes | How does `@property` work underneath? (S) | py.descriptors (keep as-is) |
| py.attribute-lookup | How attribute lookup works | A | py.instance-vs-class-attributes, py.mro-c3 | yes | What is `__getattr__` vs `__getattribute__`? (M) | — |
| py.slots | __slots__ | A | py.instance-vs-class-attributes | yes | What does `__slots__` do? (M) | py.slots (keep as-is) |
| py.metaclasses | Metaclasses | A | py.new-vs-init, py.everything-is-an-object | yes | What is a metaclass? (S) | py.metaclasses (keep as-is) |
| py.testing-basics | Testing with unittest and pytest | I | py.functions, py.try-except | no | What is a unit test? (F); `unittest` vs `pytest`? (M) | — |
| py.type-hints-deep | Typing: Optional, Union, generics | A | py.docstrings-type-hints | no | Are type hints enforced at runtime? (F); What is `mypy`? (M) | — |
| py.pep8-and-style | PEP 8 and readable Python | B | py.functions | no | What is PEP 8? (F) | — |
| py.pythonic-idioms | Pythonic idioms | I | py.list-comprehensions, py.unpacking | no | What does "Pythonic" mean? (F) | — |
| py.performance-profiling | Measuring speed: timeit and cProfile | A | py.functions | no | How find why code is slow? (M) | — |

## Mapping of the 20 existing bundled lessons
- Keep as-is: names-objects-and-binding, mutability-and-immutability, call-by-sharing, mutable-default-args, legb-scope, late-binding-closures, shallow-vs-deep-copy, interning-and-caching, gil, context-managers, mro-c3, dict-internals, list-internals, descriptors, slots, metaclasses, asyncio-event-loop.
- Split: `py.decorators-and-closures` (decorators stay; closures become `py.closures`), `py.generators-and-iteration-protocol` (yield stays; iterables/iterators/writing an iterator get own IDs), `py.python-memory-model-refcount-gc` (refcount stays; memory intro and cycle GC get own IDs).
- The five py.q.* questions are kept and attached to their nearest concept.
- Existing lessons were authored as long chaptered pieces; the new atomic concepts overlap their chapters. Reuse chapter material as the starting animation for the kept IDs, but each must be trimmed to one idea.

## Cut list
- Structural pattern matching: kept as one A concept only (rarely asked); no sub-topics.
- Walrus operator, f-string debug specifiers, positional-only `/` details: trivia.
- `__getitem__` / `__call__` / `__contains__` as separate concepts: folded into py.dunder-methods.
- Class-level topics: `__class_getitem__`, `__init_subclass__`, `abc` registration: too niche.
- `copyreg`, pickling internals, `marshal`: serialization trivia (pickle may arrive as a question only).
- `sys.path` manipulation, import hooks, namespace packages: rare.
- Free-threaded Python: mentioned inside py.gil only, no standalone concept.
- Itertools beyond basics, `functools.singledispatch`, `contextvars`, `typing.Protocol` deep dive: senior-only trivia.
- `with` for multiple managers, `ExitStack`, `tempfile`, `shutil`, `argparse`, `datetime`, `re` (regex), `random`, `math`: stdlib tour; a fresher may meet `re`/`datetime` but they are libraries, not language concepts. Reviewer may add `py.regex-basics` and `py.datetime-basics` (both B/I, anim no) if wanted.
- Web frameworks, SQL drivers, numpy/pandas: other domains.
- Coding puzzles (palindrome, Fibonacci, anagram): belong to the DSA domain or the question bank, not concepts.
- Decimal / Fraction: folded into py.float-precision.
- Heavier concurrency (queues, semaphores, event objects): only locks kept; rest cut.
- Weak references, mocking, memory sizing, stacked/class-based decorators, blocking-calls-in-async, `del` semantics, "choosing list/tuple/set/dict": cut to stay within budget (the last is covered by questions-only items). Reviewer may restore.

## Counts
Total concepts: 140. Level B: 59, I: 58, A: 23. Animated (anim yes): 92 (65%); anim no: 48.
Above the 80-140 guideline midpoint because Python is the broadest domain; fresher-tagged questions dominate B and I rows. Questions-only items: 40.

## Questions-only items
| id slug | question |
|---|---|
| py.q.args-vs-kwargs | What is the difference between `*args` and `**kwargs`? |
| py.q.list-vs-set | Difference between a list and a set? |
| py.q.list-vs-dict | When would you use a dict instead of a list? |
| py.q.append-vs-extend | Difference between `append` and `extend`? |
| py.q.sort-vs-sorted | Difference between `list.sort()` and `sorted()`? |
| py.q.remove-pop-del | Difference between `remove`, `pop` and `del`? |
| py.q.tuple-vs-namedtuple | Tuple vs namedtuple? |
| py.q.str-vs-repr | `__str__` vs `__repr__`? |
| py.q.classmethod-vs-staticmethod | `@classmethod` vs `@staticmethod` vs instance method? |
| py.q.deepcopy-vs-copy | When does `copy.copy` give a wrong result? |
| py.q.mutable-vs-immutable | Mutable vs immutable: give examples and say why it matters. |
| py.q.python-compiled-or-interpreted | Is Python compiled or interpreted? |
| py.q.python-vs-other-languages | Is Python dynamically typed? Statically? What is the difference? |
| py.q.dynamic-vs-static-typing | Dynamic vs static typing; strong vs weak typing. |
| py.q.pass-by-value-or-reference | Is Python pass by value or reference? |
| py.q.global-vs-nonlocal | `global` vs `nonlocal`? |
| py.q.break-continue-pass | `break` vs `continue` vs `pass`? |
| py.q.range-vs-xrange | `range` in Python 3: list or lazy object? |
| py.q.is-python-multithreaded | Is Python single-threaded? Does multithreading speed it up? |
| py.q.module-vs-package-vs-library | Module vs package vs library? |
| py.q.pythonpath-and-import | How does Python find a module to import? |
| py.q.init-vs-new | `__init__` vs `__new__`? |
| py.q.generator-vs-iterator | Generator vs iterator? |
| py.q.iterable-vs-iterator | Iterable vs iterator? |
| py.q.map-vs-comprehension | `map` vs list comprehension? |
| py.q.lambda-vs-def | `lambda` vs `def`? |
| py.q.threading-vs-asyncio | threading vs asyncio? |
| py.q.pickling | What is pickling? |
| py.q.docstring-vs-comment | Docstring vs comment? |
| py.q.python-memory-leaks | Can Python leak memory despite the GC? |
| py.q.wsgi-vs-asgi | WSGI vs ASGI (short definition only, no web domain content). |
| py.q.is-none | Why `x is None` rather than `x == None`? |
| py.q.empty-vs-none | Empty list vs None as a default? |
| py.q.string-concat-vs-join | Why is `"".join(parts)` better than `+=` in a loop? |
| py.q.hash-of-tuple-vs-list | Why is a tuple hashable but a list not? |
| py.q.python-keywords | What are keywords and reserved words? |
| py.q.dict-ordering | Are dicts ordered? |
| py.q.set-vs-frozenset | Set vs frozenset? |
| py.q.shallow-copy-list-slicing | `a[:]` vs `a.copy()` vs `list(a)`? |
| py.q.exception-vs-error | Exception vs Error vs Warning? |
| py.q.finally-with-return | What happens when `try` returns and `finally` also returns? |
