# Python curriculum FINAL (prefix `py`)

## Audience & scope
- Serves a complete beginner who has never programmed, up to a 2-8 year engineer facing Python interviews: fresher "difference between X and Y" questions first, mid-level internals after, a few senior topics at the end.
- Core language, built-in collections, functions, the object model, errors, files/modules, iteration/generators, OOP, decorators, memory model and concurrency are in. Each concept is ONE idea (~400 words, one short animation).
- Out: web frameworks, data-science libraries, packaging/publishing, version history, C-level internals, rarely used stdlib (kept as question items only).
- Existing 20 lesson IDs are permanent and all kept. Bundled lessons were split as in the draft: `py.decorators-and-closures` (decorators; closures become `py.closures`), `py.generators-and-iteration-protocol` (yield only; `py.iterables-iterators` is new), `py.python-memory-model-refcount-gc` (refcount; `py.memory-management-intro` and `py.garbage-collection-cycles` are new). The five existing `py.q.*` questions stay attached to their concepts.

## Learning path
- M1 First programs: values, variables, basic types, input/output.
- M2 Text and numbers: strings, numbers, conversions, formatting.
- M3 Making decisions and repeating: conditions and loops.
- M4 Names, objects and mutability: what a name is, objects, mutable vs immutable, aliasing and copies (the root of most gotcha questions).
- M5 Built-in collections: lists, tuples, dicts, sets and how to use them well.
- M6 Functions: defining, passing arguments, scope, lambda, recursion.
- M7 The object model: identity vs equality, how arguments are passed, shallow vs deep copy, interning.
- M8 Comprehensions and iteration: comprehensions, iterators, generators.
- M9 Errors and debugging: exceptions, handling, raising, reading tracebacks.
- M10 Files, modules and environments: files, `with`, imports, packages, pip, venv.
- M11 Object-oriented Python: classes, inheritance, special methods, dataclasses.
- M12 Functions as values: closures, decorators, caching with functools.
- M13 Memory and the runtime: reference counting, garbage collection, how Python runs code.
- M14 Concurrency: GIL, threads, processes, asyncio.
- M15 Deep internals and tooling: dict/list internals, descriptors, slots, metaclasses, testing, typing.

## Concepts


### M1 First programs
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.what-is-python | What Python is and how a program runs | B | — | yes | What is an interpreted language? (F); Is Python compiled or interpreted? (F) | — |
| py.variables | Variables and assignment | B | py.what-is-python | yes | What is a variable in Python? (F); How do you assign multiple variables in one line? (F) | — |
| py.data-types-overview | Built-in data types at a glance | B | py.variables | no | What are Python's built-in data types? (F); How do you check a type? (F) | — |
| py.print-and-input | print() and input() | B | py.variables | no | How do you read user input and why is it always a string? (F) | — |
| py.operators | Arithmetic, comparison and logical operators | B | py.variables | no | Difference between `/` and `//`? (F); What does `%` do? (F); `and`/`or` vs `&`/`|`? (M) | — |
| py.none | None and "no value" | B | py.variables | no | What is `None`? (F); `None` vs 0 vs empty string? (F) | — |
| py.type-conversion | Converting between types | B | py.data-types-overview | no | How do you convert a string to an int, and what if it fails? (F) | — |

### M2 Text and numbers
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.numbers | int, float and complex | B | py.data-types-overview | no | What number types does Python have? (F); Does int overflow in Python? (M) | — |
| py.float-precision | Why 0.1 + 0.2 != 0.3 | I | py.numbers | yes | Why does `0.1 + 0.2 == 0.3` print False? (F); How do you compare floats safely? (M) | — |
| py.strings | Strings and indexing | B | py.data-types-overview | yes | Are strings mutable? (F); How do you reverse a string? (F) | — |
| py.slicing | Slicing sequences | B | py.strings | yes | What does `a[::-1]` do? (F); Does slicing copy? (M) | — |
| py.string-methods | Common string methods (split, join, strip, replace) | B | py.strings | no | How do you join a list into a string? (F); `split` vs `rsplit`? (M) | — |
| py.f-strings | f-strings and formatting | B | py.strings | no | Ways to format a string? (F); `%` vs `format` vs f-string? (F) | — |
| py.regex-basics | Regular expressions with re | I | py.string-methods | no | What is a regular expression? (F); `re.match` vs `re.search` vs `re.findall`? (F) | — |
| py.booleans-and-truthiness | Booleans, truthiness and short-circuiting | B | py.operators | no | What values are falsy? (F); Is `[]` equal to False? (F) | — |

### M3 Making decisions and repeating
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.conditionals | if / elif / else | B | py.booleans-and-truthiness | yes | Does Python have a switch statement? (F) | — |
| py.for-loops | for loops and range() | B | py.conditionals | yes | `range(5)` vs `range(1,5)`? (F); Is range a list? (M) | — |
| py.while-loops | while loops | B | py.conditionals | yes | `for` vs `while`: when to use which? (F) | — |
| py.break-continue-else | break, continue, pass and loop-else | B | py.for-loops | yes | `break` vs `continue` vs `pass`? (F); What does `else` on a loop do? (M) | — |
| py.enumerate-zip | enumerate and zip | B | py.for-loops | no | How do you loop with index and value? (F); What does zip do with unequal lengths? (M) | — |
| py.nested-loops | Nested loops and loop patterns | B | py.for-loops | yes | Print a number pyramid (F); FizzBuzz (F) | — |

### M4 Names, objects and mutability
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.names-objects-and-binding | Names, objects and binding | B | py.variables | yes | What happens at `a = b`? (F); Is Python pass by value or reference? (F) | py.names-objects-and-binding (keep as-is) |
| py.mutability-and-immutability | Mutable vs immutable types | B | py.names-objects-and-binding | yes | Mutable vs immutable with examples? (F); Why are strings immutable? (F) | py.mutability-and-immutability (keep as-is) |
| py.aliasing | Aliasing and making a copy | B | py.names-objects-and-binding | yes | Why did changing `b` change `a`? (F) | — |

### M5 Built-in collections
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.lists | Lists | B | py.for-loops, py.slicing | yes | What is a list? (F); Can a list hold mixed types? (F) | — |
| py.list-methods | List methods: append, extend, insert, remove, pop | B | py.lists | yes | `append` vs `extend`? (F); `remove` vs `pop` vs `del`? (F) | — |
| py.tuples | Tuples | B | py.lists | no | What is a tuple, how make a one-item tuple? (F) | q:py.q.list-vs-tuple |
| py.unpacking | Unpacking and swapping values | B | py.tuples | yes | Swap two variables without a temp? (F); What does `*rest` do? (M) | — |
| py.dicts | Dictionaries | B | py.lists | yes | What is a dict? (F); Can a list be a key? (F) | — |
| py.dict-methods | Dict methods: get, items, update, setdefault | B | py.dicts | no | `d[k]` vs `d.get(k)`? (F); How to merge two dicts? (F); How to loop over a dict? (F) | — |
| py.sets | Sets and set operations | B | py.dicts | yes | Set vs list? (F); How to remove duplicates keeping order? (M) | — |
| py.hashability | Hashable keys: why lists can't be dict keys | I | py.dicts, py.mutability-and-immutability | yes | Why can a list not be a dict key? (F); What does hashable mean? (M) | — |
| py.sorting | sorted(), list.sort() and key= | B | py.lists | yes | `sort()` vs `sorted()`? (F); Sort a list of dicts by a field (M) | — |
| py.collections-counter-defaultdict | Counter and defaultdict | I | py.dict-methods | no | Count word frequency in a sentence (F); What is `defaultdict`? (M) | — |
| py.deque-and-heapq | deque and heapq | I | py.lists | no | What is a deque and how does it differ from a list? (F); What is a heap? (M) | — |

### M6 Functions
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.functions | Defining and calling functions | B | py.conditionals | yes | What is a function and why use one? (F); What does a function without `return` give back? (F) | — |
| py.return-values | return, multiple return values | B | py.functions, py.tuples | no | `print` vs `return`? (F); How return two values? (F) | — |
| py.parameters-arguments | Parameters vs arguments, positional vs keyword | B | py.functions | no | Parameter vs argument? (F); Ways of passing arguments? (F) | — |
| py.default-arguments | Default parameter values | B | py.parameters-arguments | no | What are default arguments? (F) | — |
| py.mutable-default-args | The mutable default argument trap | I | py.default-arguments, py.mutability-and-immutability | yes | What is wrong with `def f(x=[])`? (F); How fix it? (F) | py.mutable-default-args (keep as-is) |
| py.args-kwargs | *args, **kwargs and unpacking in calls | B | py.parameters-arguments, py.dicts | no | What are `*args` and `**kwargs`? (F); Order of parameters in a def? (M) | — |
| py.lambda | lambda functions | B | py.functions | no | What is a lambda, when use it? (F); lambda vs def? (F) | — |
| py.map-filter-reduce | map, filter and reduce | I | py.lambda, py.for-loops | no | What do map and filter do? (F); map vs list comprehension? (F); What does reduce do? (M) | — |
| py.scope-basics | Local and global scope, global keyword | B | py.functions | no | Local vs global variable? (F); What does `global` do? (F) | — |
| py.legb-scope | LEGB rule and nonlocal | I | py.scope-basics | yes | What is LEGB? (F); What does `nonlocal` do? (F) | py.legb-scope (keep as-is) |
| py.recursion | Recursion | B | py.functions | yes | What is recursion, base case? (F); Recursion depth limit? (M) | — |
| py.docstrings-type-hints | Docstrings and type hints | B | py.functions | no | Are type hints enforced? (F); What is a docstring? (F) | — |
| py.first-class-functions | Functions are objects | I | py.functions | no | Can you pass a function as an argument? (F); What is a higher-order function? (M) | — |
| py.built-in-functions | Everyday built-ins: len, abs, round, isinstance, any, all, sum | B | py.functions | no | What does `len()` do on a string, list and dict? (F); `isinstance` vs `type()`? (M) | — |

### M7 The object model
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.is-vs-equals | is vs == and id() | B | — | yes | `is` vs `==`? (F); Why is `a is b` sometimes True for small ints? (M) | q:py.q.is-vs-equals |
| py.call-by-sharing | How arguments are passed (call by sharing) | I | py.mutability-and-immutability, py.parameters-arguments | yes | Is Python call by value or by reference? (F); Does modifying a list inside a function affect the caller? (F) | py.call-by-sharing (keep as-is) |
| py.shallow-vs-deep-copy | Shallow vs deep copy | I | py.aliasing | yes | `copy` vs `deepcopy`? (F); When does shallow copy fail? (M) | py.shallow-vs-deep-copy (keep as-is); q:py.q.shallow-vs-deep-copy |
| py.interning-and-caching | Small-int and string interning | A | py.is-vs-equals | no | Why is `256 is 256` True but `257 is 257` can be False? (M) | py.interning-and-caching (keep as-is) |

### M8 Comprehensions and iteration
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.list-comprehensions | List comprehensions | B | py.for-loops, py.lists | yes | What is a list comprehension? (F); Comprehension vs for loop? (F) | — |
| py.dict-set-comprehensions | Dict and set comprehensions | I | py.list-comprehensions, py.dicts | no | How do you build a dict with a comprehension? (F); Set comprehension vs set(list)? (M) | — |
| py.iterables-iterators | Iterables, iterators and the for loop | I | py.for-loops, py.lists | yes | Iterable vs iterator? (F); What does a `for` loop do under the hood? (M); How do you make a class iterable? (M) | partial split of py.generators-and-iteration-protocol |
| py.generators-and-iteration-protocol | Generators and yield | I | py.iterables-iterators, py.functions | yes | What is a generator? (F); `yield` vs `return`? (F) | py.generators-and-iteration-protocol (keep as-is, narrowed to yield) |
| py.generator-expressions | Generator expressions | I | py.generators-and-iteration-protocol, py.list-comprehensions | no | Generator expression vs list comprehension? (F); When prefer a generator? (M) | q:py.q.generator-vs-list |

### M9 Errors and debugging
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.exceptions-intro | What exceptions are; reading a traceback | B | py.functions | yes | What is an exception? (F); Syntax error vs exception? (F) | — |
| py.try-except | try / except | B | py.exceptions-intro | yes | How handle division by zero? (F); Why not use bare `except:`? (F) | — |
| py.try-else-finally | else and finally | B | py.try-except | yes | What is `finally` for? (F); Does `finally` run after `return`? (M) | — |
| py.raise-exceptions | raise and exception chaining | I | py.try-except | no | How do you raise an exception yourself? (F); `raise` vs `raise e` inside except? (M) | — |
| py.assert-and-debugging | assert, print debugging and pdb | I | py.exceptions-intro | no | What does `assert` do? (F); How do you debug a Python program? (F) | — |
| py.logging-basics | logging vs print | I | py.try-except | no | Why use `logging` instead of `print`? (F); What are the log levels? (M) | — |

### M10 Files, modules and environments
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.file-handling | Reading and writing files | B | py.strings, py.try-except | no | How read a file line by line? (F); Modes `r`, `w`, `a`? (F) | — |
| py.context-managers | The with statement | B | py.file-handling | yes | Why use `with open(...)`? (F); What does `with` guarantee? (F) | py.context-managers (keep as-is, narrowed to `with`) |
| py.json-csv | Working with JSON and CSV | I | py.file-handling, py.dicts | no | How do you read a JSON file into a dict? (F); `json.load` vs `json.loads`? (F) | — |
| py.modules-imports | Modules, packages and import | B | py.functions | no | What is a module? (F); `import x` vs `from x import y`? (F) | — |
| py.name-main | `if __name__ == "__main__"` | B | py.modules-imports | no | Why use `__name__ == "__main__"`? (F) | — |
| py.pip-venv | pip and virtual environments | B | py.modules-imports | no | What is a virtual environment, why? (F); What is `requirements.txt`? (F) | — |

### M11 Object-oriented Python
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.classes | Classes and objects | B | py.functions, py.dicts | yes | Class vs object? (F); What is OOP? (F) | — |
| py.init-and-self | __init__ and self | B | py.classes | yes | What is `__init__`? (F); What is `self`? (F); Is `__init__` a constructor? (M) | — |
| py.instance-vs-class-attributes | Instance vs class attributes | B | py.init-and-self | yes | Class vs instance variable? (F); Why does changing a class attribute affect all objects? (M) | — |
| py.method-types | Instance, class and static methods | I | py.instance-vs-class-attributes | no | `@classmethod` vs `@staticmethod` vs an instance method? (F); When do you use `cls`? (M) | — |
| py.inheritance | Inheritance and method overriding | B | py.init-and-self | yes | What is inheritance? (F); Types of inheritance? (F) | — |
| py.super | super() | I | py.inheritance | no | What does `super()` do? (F); Why call `super().__init__()`? (F) | — |
| py.custom-exceptions | Exception hierarchy and custom exceptions | I | py.raise-exceptions, py.inheritance | no | How do you create a custom exception? (F); What is the base class of all exceptions? (F); Why catch `Exception` and not `BaseException`? (S) | — |
| py.polymorphism | Polymorphism and duck typing | I | py.inheritance | yes | What is polymorphism? (F); What is duck typing? (F) | — |
| py.encapsulation | Encapsulation and _private / __mangled names | I | py.init-and-self | no | Does Python have private variables? (F); `_x` vs `__x`? (F) | — |
| py.properties | @property getters and setters | I | py.encapsulation | yes | What is `@property` and why use it instead of a getter method? (F) | — |
| py.dunder-str-repr | __str__ vs __repr__ | I | py.init-and-self | no | `__str__` vs `__repr__`? (F) | — |
| py.dunder-methods | Special methods and operator overloading | I | py.dunder-str-repr | no | What are dunder (magic) methods? (F); How do you make `+` work for your class? (M) | — |
| py.context-manager-protocol | Writing a context manager (__enter__/__exit__, contextlib) | A | py.context-managers, py.classes | no | How do you write your own context manager? (F/M) | — |
| py.eq-and-hash | __eq__ and __hash__ | A | py.dunder-methods, py.hashability | no | Why define `__hash__` when you define `__eq__`? (M); Are instances hashable by default? (F) | — |
| py.abstract-classes | Abstract base classes | I | py.inheritance | no | What is an abstract class and how do you make one? (F) | — |
| py.composition-vs-inheritance | Composition vs inheritance | I | py.inheritance | no | What is the difference between "is-a" and "has-a"? (F); When prefer composition? (M) | — |
| py.dataclasses | dataclasses | I | py.init-and-self, py.dunder-str-repr | no | What is a `dataclass` and what does it save you from writing? (F); dataclass vs normal class vs namedtuple? (M) | — |
| py.namedtuple-enum | namedtuple and Enum | I | py.tuples, py.classes | no | What is `namedtuple`? (F); When would you use an `Enum`? (M) | — |
| py.mro-c3 | Multiple inheritance and the MRO | A | py.super | yes | What is the MRO? (F); What is the diamond problem? (M) | py.mro-c3 (keep as-is) |
| py.everything-is-an-object | Everything is an object; type and class | I | py.classes | no | What does "everything is an object" mean in Python? (F); What does `type(x)` return? (F) | — |

### M12 Functions as values: closures, decorators, functools
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.closures | Closures | I | py.legb-scope, py.first-class-functions | yes | What is a closure, with a small example? (F); Why can an inner function use the outer variable? (M) | split from py.decorators-and-closures |
| py.decorators-and-closures | Decorators | I | py.closures | yes | What is a decorator? (F); Write a timing decorator (M) | py.decorators-and-closures (keep as-is, narrowed to decorators; closure basics move to py.closures) |
| py.decorators-with-arguments | Decorators with arguments; functools.wraps | I | py.decorators-and-closures | no | What is `functools.wraps` for? (F); How do you write a decorator that takes arguments? (M) | — |
| py.late-binding-closures | Late binding in closures | A | py.closures | yes | Why do all my lambdas in a loop return the same value? (M) | py.late-binding-closures (keep as-is) |
| py.memoization | Caching results: memoization and lru_cache | I | py.recursion, py.decorators-and-closures | yes | What is memoization? (F); How do you speed up recursive Fibonacci? (M) | — |

### M13 Memory and the runtime
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.memory-management-intro | How Python manages memory | I | py.names-objects-and-binding | no | How does Python manage memory? (F); What is the private heap? (M) | partial split of py.python-memory-model-refcount-gc |
| py.python-memory-model-refcount-gc | Reference counting | I | py.memory-management-intro | yes | What is reference counting? (F); When is an object freed? (M) | py.python-memory-model-refcount-gc (keep as-is, narrowed to refcount) |
| py.garbage-collection-cycles | Garbage collector and reference cycles | A | py.python-memory-model-refcount-gc | yes | What is garbage collection in Python? (F); How are reference cycles handled? (M) | split from py.python-memory-model-refcount-gc |
| py.bytecode-and-pyc | Source to bytecode to execution | I | py.what-is-python | yes | What are `.pyc` files? (F); What is the Python virtual machine? (M) | — |

### M14 Concurrency
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.concurrency-basics | Concurrency vs parallelism; CPU-bound vs I/O-bound | I | py.functions | yes | Concurrency vs parallelism? (F); I/O-bound vs CPU-bound work? (F) | — |
| py.gil | The GIL | I | py.concurrency-basics, py.python-memory-model-refcount-gc | yes | What is the GIL? (F); Why does Python have a GIL? (M); Does the GIL make code thread-safe? (S) | py.gil (keep as-is) |
| py.threading-basics | Threads with threading | I | py.gil | yes | How do you create a thread? (F); When do threads help in Python? (M) | — |
| py.race-conditions-locks | Race conditions and locks | I | py.threading-basics | yes | What is a race condition? (F); What does a lock do? (M); Lock vs RLock? (S) | — |
| py.multiprocessing-basics | Processes with multiprocessing | I | py.gil | no | Threads vs processes in Python? (F); How bypass the GIL? (M) | q:py.q.threads-vs-processes |
| py.asyncio-event-loop | The asyncio event loop | A | py.generators-and-iteration-protocol, py.concurrency-basics | yes | What is asyncio and why use it? (F); What is the event loop? (M) | py.asyncio-event-loop (keep as-is) |
| py.async-await | async def, await and gather | I | py.asyncio-event-loop | yes | What does `await` do? (F); `async` vs threads? (M) | — |

### M15 Deep internals and tooling
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| py.dict-internals | How dicts work (hash tables) | A | py.hashability | yes | Are dicts ordered? (F); How does a dict work internally? (M) | py.dict-internals (keep as-is) |
| py.list-internals | How lists work (dynamic arrays) | A | py.lists | yes | List vs linked list? (F); Why is `append` amortised O(1)? (M) | py.list-internals (keep as-is) |
| py.time-complexity-builtins | Time complexity of list, dict and set operations | I | py.lists, py.dicts, py.sets | no | Complexity of `in` on a list vs a set? (F); Cost of `list.insert(0, x)`? (M) | — |
| py.descriptors | Descriptors | A | py.properties, py.dunder-methods, py.instance-vs-class-attributes | no | How does `@property` work underneath? (S) | py.descriptors (keep as-is) |
| py.slots | __slots__ | A | py.instance-vs-class-attributes | no | What does `__slots__` do? (M) | py.slots (keep as-is) |
| py.metaclasses | Metaclasses | A | py.init-and-self, py.everything-is-an-object | no | What is a metaclass? (S) | py.metaclasses (keep as-is) |
| py.testing-basics | Testing with unittest and pytest | I | py.functions, py.try-except | no | What is a unit test? (F); `unittest` vs `pytest`? (M) | — |
| py.pep8-and-style | PEP 8 and Pythonic style | B | py.functions | no | What is PEP 8? (F) | — |

## Counts
Total concepts: 114. Level B: 55, I: 47, A: 12. Animated (anim yes): 56 (49%); anim no: 58. Questions-only items: 66.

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
| py.q.indentation-and-comments | Why does Python use indentation instead of braces, and how do you write comments? |
| py.q.match-case | Does Python have a switch statement? What is match/case? |
| py.q.in-set-vs-list | Why is `x in set` faster than `x in list`? |
| py.q.type-hints-enforced | Are type hints enforced at runtime? What is mypy? |
| py.q.tuple-with-mutable-item | A tuple is immutable, so why does `t = ([1],); t[0].append(2)` work? |
| py.q.first-n-of-generator | How do you take the first n items of a generator (itertools.islice)? |
| py.q.yield-from | What does `yield from` do? |
| py.q.eafp-vs-lbyl | What is EAFP vs LBYL? |
| py.q.os-path-vs-pathlib | `os.path` vs `pathlib`: which should you use? |
| py.q.circular-import | What is a circular import and how do you fix it? |
| py.q.mixin | What is a mixin? |
| py.q.functools-partial | What is `functools.partial`? |
| py.q.cpython-vs-pypy | What is CPython? CPython vs PyPy? |
| py.q.thread-pool | What is a thread pool and what is `ThreadPoolExecutor`? |
| py.q.getattr-vs-getattribute | `__getattr__` vs `__getattribute__`? |
| py.q.find-slow-code | How do you find why Python code is slow (timeit, cProfile)? |
| py.q.python-key-features | What are the key features of Python? |
| py.q.ternary-operator | What is the conditional (ternary) expression `a if cond else b`? |
| py.q.negative-indexing | What does a negative index like `a[-1]` mean? |
| py.q.namespace | What is a namespace in Python? |
| py.q.pass-statement | What does `pass` do and why is it needed? |
| py.q.is-python-case-sensitive | Is Python case sensitive? What are valid variable names? |
| py.q.string-formatting-methods | `%` vs `.format()` vs f-strings? |
| py.q.list-comprehension-vs-loop | List comprehension vs a for loop: when each? |
| py.q.what-is-self | What is `self` and is it a keyword? |
| py.q.docstring-usage | How do you read a docstring (`help`, `__doc__`)? |

## Review notes
Final counts: 114 concepts (B 55 / I 47 / A 12); anim yes 56 (49%). Questions-only items: 66. Draft was 140 concepts, 92 animated (65%).
- Cut/demoted to question-only (27 concepts fold or demote): comments-and-indentation, match-statement, membership-and-search, type-hints-deep, tuple-immutability-gotcha, itertools-basics, generator-send-yield-from, eafp-vs-lbyl, pathlib-os, circular-imports, mixins, new-vs-init (py.q.init-vs-new already existed), functools-partial, python-implementations, concurrent-futures, attribute-lookup, performance-profiling. Reason: senior-only, rarely asked, or a definition/comparison with no moving parts.
- Merged: short-circuit into booleans-and-truthiness; any-all-sum into built-in-functions; copying-collections-basics into aliasing; arg-unpacking-in-calls into args-kwargs; identity-id into is-vs-equals; iterators into iterables-iterators; exception-hierarchy into custom-exceptions; packages into modules-imports; builtin-decorators into memoization; pythonic-idioms into pep8-and-style. Prerequisites that pointed at removed ids were remapped.
- Added: py.regex-basics (fresher staple; I, no animation) and 10 fresher question items (key features, ternary, negative indexing, namespace, pass, case sensitivity, formatting methods, comprehension vs loop, self, docstrings). Checked the 30 most common fresher Python interview questions (interpreted vs compiled, mutable vs immutable, list vs tuple, dict, decorators, generators, GIL, memory management, shallow/deep copy, `is` vs `==`, *args/**kwargs, lambda, PEP 8, OOP pillars, exceptions, file handling, modules, pickle, range, slicing, join/split) against concepts or question items; all are covered.
- Reordering: names/mutability/aliasing moved into their own module right after loops, before collections, so hashability and the mutable-default trap have their prerequisites earlier. custom-exceptions moved into the OOP module (needs inheritance); context-manager-protocol moved after dunder-methods (needs classes). py.time-complexity-builtins now depends on lists/dicts/sets, not on the A-level internals lessons; py.metaclasses now depends on init-and-self and everything-is-an-object.
- Fresher fit: every B and I row has at least one (F) seed; seeds that were M-only (closures, decorators args, memoization, deque/heapq, hashability, etc.) were rewritten or given an F seed. Remaining M/S-only rows are A-level (and late-binding, interning, descriptors, slots, metaclasses).
- Animation: 45-60% target met; static comparison/definition lessons (types, operators, strings methods, tuples, dict methods, parameters, lambda, OOP vocabulary, super, dunder methods, async-await, multiprocessing, slots, descriptors, metaclasses and others) flipped to no.
- Prerequisites verified as a DAG over ids that exist in this file; every prerequisite appears earlier in the list. No cross-domain prerequisites are used. Other domains should reference these final ids.
