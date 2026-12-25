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
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| py.what-is-python | What Python is and how a program runs | B | — | yes | What is an interpreted language? (F); Is Python compiled or interpreted? (F) | — | Source file flows into the interpreter box, which runs one line at a time and prints output beside it [S] |
| py.comments-and-indentation | Comments, indentation and code blocks | B | py.what-is-python | yes | Why does Python use indentation instead of braces? (F); How do you write comments? (F) | — | Same code twice: indented block highlights as one unit, a mis-indented line turns red with an error; comments fade out when run [S] |
| py.variables | Variables and assignment | B | py.what-is-python | yes | What is a variable in Python? (F); How do you assign multiple variables in one line? (F) | — | Labelled boxes appear as `x = 5` runs; reassigning swaps the contents while a multi-assign line fills three labels at once [S] |
| py.data-types-overview | Built-in data types at a glance | B | py.variables | yes | What are Python's built-in data types? (F); How do you check a type? (F) | — | A shelf of value cards (int, float, str, bool, list...) each tagged by type() as the type call runs on them [S] |
| py.print-and-input | print() and input() | B | py.variables | yes | How do you read user input and why is it always a string? (F) | — | Typed text flows from keyboard into input(); the result box shows a str badge, then int() converts it before arithmetic [S] |
| py.operators | Arithmetic, comparison and logical operators | B | py.variables | yes | Difference between `/` and `//`? (F); What does `%` do? (F); `and`/`or` vs `&`/`|`? (M) | — | Worked expressions evaluate step by step: 7/2 vs 7//2 vs 7%2 on a number line, then and/or vs &/| on truth tables [M] |
| py.none | None and "no value" | B | py.variables | yes | What is `None`? (F); `None` vs 0 vs empty string? (F) | — | Three empty-looking boxes (None, 0, "") compared with == and is, each lighting up differently [S] |
| py.type-conversion | Converting between types | B | py.data-types-overview | yes | How do you convert a string to an int, and what if it fails? (F) | — | int("42") succeeds with a flip animation; int("abc") hits a ValueError wall, then a try/except lets it through [S] |

### M2 Text and numbers
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| py.numbers | int, float and complex | B | py.data-types-overview | yes | What number types does Python have? (F); Does int overflow in Python? (M) | — | Number line with int growing digits without overflow beside float with fixed-width slots, plus a complex number on a plane [S] |
| py.float-precision | Why 0.1 + 0.2 != 0.3 | I | py.numbers | yes | Why does `0.1 + 0.2 == 0.3` print False? (F); How do you compare floats safely? (M) | — | 0.1 is shown as a repeating binary fraction being chopped; adding 0.1+0.2 lands a hair off 0.3, then isclose draws a tolerance band [M] |
| py.strings | Strings and indexing | B | py.data-types-overview | yes | Are strings mutable? (F); How do you reverse a string? (F) | — | A string as a row of indexed cells with positive and negative indices; attempting s[0]='x' bounces off [S] |
| py.slicing | Slicing sequences | B | py.strings | yes | What does `a[::-1]` do? (F); Does slicing copy? (M) | — | A window slides over indexed cells showing start:stop:step selections including [::-1] producing a reversed copy [M] |
| py.string-methods | Common string methods (split, join, strip, replace) | B | py.strings | yes | How do you join a list into a string? (F); `split` vs `rsplit`? (M) | — | A sentence is split into tokens, joined back with a separator, stripped and replaced, each step as a before/after [S] |
| py.bytes-and-encoding | Text, bytes and encoding (str vs bytes, UTF-8) | I | py.strings | yes | What is the difference between str and bytes? (F); What is UTF-8? (M) | — | Text characters map to code numbers, then to bytes via encoding; decoding with the wrong encoding garbles the output [M] |
| py.string-building-join | Why join beats += when building strings | I | py.string-methods | yes | Why is "".join(parts) better than += in a loop? (F) | q:py.q.string-concat-vs-join (promoted) | Side by side: += in a loop recopies the growing string each step while join collects pieces and builds once [S] |
| py.f-strings | f-strings and formatting | B | py.strings | yes | Ways to format a string? (F); `%` vs `format` vs f-string? (F) | — | A template with holes; values from variables slide into {} slots including a format spec like :.2f [S] |
| py.regex-basics | Regular expressions with re | I | py.string-methods | yes | What is a regular expression? (F); `re.match` vs `re.search` vs `re.findall`? (F) | — | A pattern slides over text highlighting matches; match fails at position 0 where search and findall succeed [M] |
| py.booleans-and-truthiness | Booleans, truthiness and short-circuiting | B | py.operators | yes | What values are falsy? (F); Is `[]` equal to False? (F) | — | A sorting gate: values (0, "", [], 5, "a") pass through and come out labelled falsy or truthy [S] |
| py.short-circuit | Short-circuit evaluation | I | py.booleans-and-truthiness | yes | What does `x or 5` return? (F); What does `and` return? (M) | — | `a or b` / `a and b` evaluated left to right with a stop sign when the answer is already known, returning the operand itself [S] |

### M3 Making decisions and repeating
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| py.conditionals | if / elif / else | B | py.booleans-and-truthiness | yes | Does Python have a switch statement? (F) | — | Flowchart with a token walking down if/elif/else branches until a condition is true [S] |
| py.for-loops | for loops and range() | B | py.conditionals | yes | `range(5)` vs `range(1,5)`? (F); Is range a list? (M) | — | A pointer steps through range(5) cells, loop variable updates, body executes each time [S] |
| py.while-loops | while loops | B | py.conditionals | yes | `for` vs `while`: when to use which? (F) | — | A condition gate checked before each lap; counter changes until it fails, plus an infinite-loop warning if never updated [S] |
| py.break-continue-else | break, continue, pass and loop-else | B | py.for-loops | yes | `break` vs `continue` vs `pass`? (F); What does `else` on a loop do? (M) | — | Three tokens run the same loop: break exits, continue jumps to next lap, pass does nothing; loop-else fires only when no break [M] |
| py.enumerate-zip | enumerate and zip | B | py.for-loops | yes | How do you loop with index and value? (F); What does zip do with unequal lengths? (M) | — | Two lists feed pairs into a loop: enumerate adds index tags, zip pairs by position and stops at the shorter list [S] |
| py.nested-loops | Nested loops and loop patterns | B | py.for-loops | yes | Print a number pyramid (F); FizzBuzz (F) | — | Grid builds cell by cell as outer and inner counters tick, producing a pyramid pattern; FizzBuzz row colored by rule [M] |

### M4 Names, objects and mutability
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| py.names-objects-and-binding | Names, objects and binding | B | py.variables | yes | What happens at `a = b`? (F); Is Python pass by value or reference? (F) | py.names-objects-and-binding (keep as-is) | Names as sticky labels pointing at object boxes; `b = a` adds a second label instead of copying [M] |
| py.mutability-and-immutability | Mutable vs immutable types | B | py.names-objects-and-binding | yes | Mutable vs immutable with examples? (F); Why are strings immutable? (F) | py.mutability-and-immutability (keep as-is) | Mutating a list in place keeps its identity while "changing" a string builds a new object and rebinds the name [M] |
| py.aliasing | Aliasing and making a copy | B | py.names-objects-and-binding | yes | Why did changing `b` change `a`? (F) | — | Two names on one list: append through one name is visible through the other; then a copy splits them [S] |

### M5 Built-in collections
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| py.lists | Lists | B | py.for-loops, py.slicing | yes | What is a list? (F); Can a list hold mixed types? (F) | — | A row of numbered slots holding mixed items; index, assign and slice highlight cells [S] |
| py.list-methods | List methods: append, extend, insert, remove, pop | B | py.lists | yes | `append` vs `extend`? (F); `remove` vs `pop` vs `del`? (F) | — | Each method acts on the same list: append adds one at the end, extend splices several, insert shifts, pop/remove/del differ [M] |
| py.tuples | Tuples | B | py.lists | yes | What is a tuple, how make a one-item tuple? (F) | q:py.q.list-vs-tuple | A sealed row of cells: assignment attempts bounce, and the one-item tuple needs its trailing comma to appear [S] |
| py.unpacking | Unpacking and swapping values | B | py.tuples | yes | Swap two variables without a temp? (F); What does `*rest` do? (M) | — | Values on the right slide into names on the left; swap crosses two arrows; *rest scoops up the middle [S] |
| py.match-statement | Structural pattern matching (match/case) | I | py.conditionals, py.tuples | yes | What is Python's version of switch? (F); What is match/case? (M) | — | A value falls through case patterns top to bottom, binding parts of a tuple when a pattern matches [M] |
| py.dicts | Dictionaries | B | py.lists | yes | What is a dict? (F); Can a list be a key? (F) | — | Keys hash to a labelled drawer; lookup jumps straight to the value, a list key is rejected [S] |
| py.dict-methods | Dict methods: get, items, update, setdefault | B | py.dicts | yes | `d[k]` vs `d.get(k)`? (F); How to merge two dicts? (F); How to loop over a dict? (F) | — | get with a default vs d[k] raising KeyError; items() unfolds pairs into a loop; update merges two dicts [M] |
| py.copying-collections-basics | Making a copy of a list or dict | B | py.aliasing, py.lists, py.dicts | yes | `b = a` vs `b = a.copy()`? (F); `a[:]` vs `a.copy()` vs `list(a)`? (F) | — | Side by side: b = a shares one list while a.copy() and dict(d) make a second independent box [S] |
| py.sets | Sets and set operations | B | py.dicts | yes | Set vs list? (F); How to remove duplicates keeping order? (M) | — | Two overlapping circles fill as union, intersection and difference run; duplicates vanish on insert [S] |
| py.membership-and-search | in, index and count | B | py.lists, py.sets | yes | Why is `x in set` faster than `x in list`? (F) | — | `x in list` scans cell by cell while `x in set` jumps to one bucket; index and count shown on a list [S] |
| py.hashability | Hashable keys: why lists can't be dict keys | I | py.dicts, py.mutability-and-immutability | yes | Why can a list not be a dict key? (F); What does hashable mean? (M) | — | Item goes through a hash machine; an unchanged tuple gets a stable number while a mutated list's number would drift [M] |
| py.tuple-immutability-gotcha | Tuples hold mutable items; += on a tuple item | A | py.tuples, py.mutability-and-immutability | yes | A tuple is immutable, so why does `t[0].append(2)` work on `([1],)`? (F) | — | A tuple whose cell points at a list: the list grows while the tuple's pointers stay fixed; += on the tuple item raises after mutating [M] |
| py.sorting | sorted(), list.sort() and key= | B | py.lists | yes | `sort()` vs `sorted()`? (F); Sort a list of dicts by a field (M) | — | Cards reorder as sorted() returns a new list while .sort() rearranges the original; key function computes sort badges [M] |
| py.sort-stability | Stable sorting and multi-key sorts | I | py.sorting | yes | What is a stable sort and does Python's sort have it? (F); How do you sort by two keys? (F) | — | Records with equal keys keep their original order after a sort, shown by colour-coding ties before and after [S] |
| py.collections-counter-defaultdict | Counter and defaultdict | I | py.dict-methods | yes | Count word frequency in a sentence (F); What is `defaultdict`? (M) | — | Words stream in and tally bars grow in Counter; missing keys auto-create a default slot in defaultdict [S] |
| py.deque-and-heapq | deque and heapq | I | py.lists | yes | What is a deque and how does it differ from a list? (F); What is a heap? (M) | — | Deque grows and pops at both ends in O(1) while a heap bubbles the smallest to the top [M] |

### M6 Functions
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| py.functions | Defining and calling functions | B | py.conditionals | yes | What is a function and why use one? (F); What does a function without `return` give back? (F) | — | Call arrow jumps into a function box, arguments bind to parameters, return value arrow comes back; no return gives None [S] |
| py.return-values | return, multiple return values | B | py.functions, py.tuples | yes | `print` vs `return`? (F); How return two values? (F) | — | Two values leave the function packed as a tuple and unpack into two names; print vs return contrasted [S] |
| py.parameters-arguments | Parameters vs arguments, positional vs keyword | B | py.functions | yes | Parameter vs argument? (F); Ways of passing arguments? (F) | — | Call site arguments plug into parameter sockets by position, then by keyword name in any order [S] |
| py.default-arguments | Default parameter values | B | py.parameters-arguments | yes | What are default arguments? (F) | — | A call omits an argument and the default value fills the socket [S] |
| py.mutable-default-args | The mutable default argument trap | I | py.default-arguments, py.mutability-and-immutability | yes | What is wrong with `def f(x=[])`? (F); How fix it? (F) | py.mutable-default-args (keep as-is) | The default list is created once at def time; each call appends to the same list and it grows; the None-sentinel fix creates a fresh list [M] |
| py.args-kwargs | *args, **kwargs and unpacking in calls | B | py.parameters-arguments, py.dicts | yes | What are `*args` and `**kwargs`? (F); Order of parameters in a def? (M) | — | Extra positional values pour into a tuple *args, extra keyword values into a dict **kwargs [S] |
| py.arg-unpacking-in-calls | Unpacking with * and ** in calls; keyword-only arguments | I | py.args-kwargs | yes | What does `f(*lst)` do? (F); What is a bare `*` in a signature? (M) | — | f(*lst) fans a list out into separate arguments and f(**d) fans a dict out into keywords; a bare * walls off keyword-only parameters [S] |
| py.lambda | lambda functions | B | py.functions | yes | What is a lambda, when use it? (F); lambda vs def? (F) | — | A tiny anonymous function is built inline and passed as key= to sorted, shown beside the equivalent def [S] |
| py.map-filter-reduce | map, filter and reduce | I | py.lambda, py.for-loops | yes | What do map and filter do? (F); map vs list comprehension? (F); What does reduce do? (M) | — | A conveyor belt: map transforms each item, filter drops some, reduce folds all into one value [M] |
| py.scope-basics | Local and global scope, global keyword | B | py.functions | yes | Local vs global variable? (F); What does `global` do? (F) | — | Nested boxes: a name defined inside a function is invisible outside; global keyword lets the function reach the outer name [S] |
| py.legb-scope | LEGB rule and nonlocal | I | py.scope-basics | yes | What is LEGB? (F); What does `nonlocal` do? (F) | py.legb-scope (keep as-is) | Lookup arrow walks Local, Enclosing, Global, Built-in boxes in order until it finds the name; nonlocal rebinds the enclosing one [M] |
| py.recursion | Recursion | B | py.functions | yes | What is recursion, base case? (F); Recursion depth limit? (M) | — | A function call stacks copies of itself down to the base case, then returns unwind with results [M] |
| py.docstrings-type-hints | Docstrings and type hints | B | py.functions | yes | Are type hints enforced? (F); What is a docstring? (F) | — | A function with an annotated signature shows hints as labels that are ignored at run time when a wrong type is passed [S] |
| py.first-class-functions | Functions are objects | I | py.functions | yes | Can you pass a function as an argument? (F); What is a higher-order function? (M) | — | A function object is put in a variable, a list and passed as an argument like any value [S] |
| py.functools-partial | functools.partial | I | py.first-class-functions | yes | What is `functools.partial` and when is it useful? (F) | — | A function with two sockets has one pre-filled, producing a new one-socket function [S] |
| py.built-in-functions | Everyday built-ins: len, abs, round, isinstance, any, all, sum | B | py.functions | yes | What does `len()` do on a string, list and dict? (F); `isinstance` vs `type()`? (M) | — | Each built-in is a small machine: len on str/list/dict, round, isinstance check mark vs type(), sum over a list [S] |
| py.any-all-sum | any, all, sum, min and max | B | py.lists | yes | What do `any` and `all` return on an empty list? (F); How do you find the largest item? (F) | — | Boolean lamps over a list: any lights if one is on, all only if every one is on, including the empty-list edge case [S] |

### M7 The object model
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| py.is-vs-equals | is vs == and id() | B | py.names-objects-and-binding | yes | `is` vs `==`? (F); Why is `a is b` sometimes True for small ints? (M) | q:py.q.is-vs-equals | Two lists with equal contents get different id tags: == compares contents, is compares identity [S] |
| py.identity-id | id() and object identity | I | py.names-objects-and-binding, py.is-vs-equals | yes | What does `id()` return? (F); When are two ids equal? (M) | — | id() shown as an address tag on each object; reassigning moves the label but the tag stays with the object [S] |
| py.call-by-sharing | How arguments are passed (call by sharing) | I | py.mutability-and-immutability, py.parameters-arguments | yes | Is Python call by value or by reference? (F); Does modifying a list inside a function affect the caller? (F) | py.call-by-sharing (keep as-is) | Caller list and parameter point at the same object: append inside the function shows outside; rebinding the parameter does not [M] |
| py.shallow-vs-deep-copy | Shallow vs deep copy | I | py.aliasing | yes | `copy` vs `deepcopy`? (F); When does shallow copy fail? (M) | py.shallow-vs-deep-copy (keep as-is); q:py.q.shallow-vs-deep-copy | Nested list copied: outer new but inner lists still shared (shallow), then deepcopy duplicates every level [M] |
| py.interning-and-caching | Small-int and string interning | A | py.is-vs-equals | yes | Why is `256 is 256` True but `257 is 257` can be False? (M) | py.interning-and-caching (keep as-is) | Small ints share pre-made objects while large ones are fresh; `is` result flips between -5..256 and beyond [S] |

### M8 Comprehensions and iteration
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| py.list-comprehensions | List comprehensions | B | py.for-loops, py.lists | yes | What is a list comprehension? (F); Comprehension vs for loop? (F) | — | A for-loop transforms into one bracketed line; items flow through condition and expression into a new list [S] |
| py.dict-set-comprehensions | Dict and set comprehensions | I | py.list-comprehensions, py.dicts | yes | How do you build a dict with a comprehension? (F); Set comprehension vs set(list)? (M) | — | Pairs stream into a new dict or set with the braces version of the same pipeline [S] |
| py.iterables-iterators | Iterables, iterators and the for loop | I | py.for-loops, py.lists | yes | Iterable vs iterator? (F); What does a `for` loop do under the hood? (M); How do you make a class iterable? (M) | partial split of py.generators-and-iteration-protocol (class-based iterators: py.iterators) | A bookmark (iterator) walks through a list one next() at a time until StopIteration; for loop does this automatically [M] |
| py.generators-and-iteration-protocol | Generators and yield | I | py.iterables-iterators, py.functions | yes | What is a generator? (F); `yield` vs `return`? (F) | py.generators-and-iteration-protocol (keep as-is, narrowed to yield) | A function pauses at yield, hands out a value, then resumes where it left off on the next call [M] |
| py.generator-expressions | Generator expressions | I | py.generators-and-iteration-protocol, py.list-comprehensions | yes | Generator expression vs list comprehension? (F); When prefer a generator? (M) | q:py.q.generator-vs-list | Two pipelines: a list comprehension builds all items in memory, a generator expression produces one at a time [S] |
| py.itertools-basics | itertools: chain, islice, groupby, product | I | py.generator-expressions | yes | How do you take the first n items of an infinite generator? (F/M); What does `chain` do? (F) | — | chain joins iterables, islice takes the first n of an endless stream, groupby groups consecutive items, product pairs all [M] |
| py.generator-send-yield-from | send() and yield from | A | py.generators-and-iteration-protocol | yes | What does `yield from` do? (M); Can you send a value into a generator? (S) | — | yield from delegates to an inner generator and send() pushes a value back in at the paused yield [M] |

### M9 Errors and debugging
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| py.exceptions-intro | What exceptions are; reading a traceback | B | py.functions | yes | What is an exception? (F); Syntax error vs exception? (F) | — | A traceback is read bottom up: the error line, then the call chain arrows pointing back to the origin [S] |
| py.try-except | try / except | B | py.exceptions-intro | yes | How handle division by zero? (F); Why not use bare `except:`? (F) | — | Error raised inside try jumps over the rest of the block into the matching except branch [S] |
| py.try-else-finally | else and finally | B | py.try-except | yes | What is `finally` for? (F); Does `finally` run after `return`? (M) | — | Flow paths: else runs on success, finally always runs, even when return or an error occurs [M] |
| py.raise-exceptions | raise and exception chaining | I | py.try-except | yes | How do you raise an exception yourself? (F); `raise` vs `raise e` inside except? (M) | — | raise creates and throws an exception; chaining `from` links a cause to the new error in the traceback [S] |
| py.eafp-vs-lbyl | EAFP vs LBYL | I | py.try-except | yes | What does "easier to ask forgiveness than permission" mean? (F) | — | Two flowcharts for the same task: check-then-act vs try-then-handle, with a race where the check goes stale [S] |
| py.assert-and-debugging | assert, print debugging and pdb | I | py.exceptions-intro | yes | What does `assert` do? (F); How do you debug a Python program? (F) | — | A failed assert halts with a message; a breakpoint steps a program line by line while variables are inspected [S] |
| py.logging-basics | logging vs print | I | py.try-except | yes | Why use `logging` instead of `print`? (F); What are the log levels? (M) | — | Messages at different levels pass through a threshold filter into a log with timestamps; print has no filter [S] |

### M10 Files, modules and environments
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| py.file-handling | Reading and writing files | B | py.strings, py.try-except | yes | How read a file line by line? (F); Modes `r`, `w`, `a`? (F) | — | A file handle opens, lines stream into a loop, and modes r/w/a differ in what happens to existing content [S] |
| py.pathlib-os | Paths: pathlib and os | I | py.file-handling | yes | `os.path` vs `pathlib`: which should you use? (F) | — | A path built from parts with the / operator, then asked for name, suffix, parent and existence, compared to string slicing [S] |
| py.context-managers | The with statement | B | py.file-handling | yes | Why use `with open(...)`? (F); What does `with` guarantee? (F) | py.context-managers (keep as-is, narrowed to `with`) | `with open` block: enter opens the file, leaving the block (even via error) closes it automatically [S] |
| py.json-csv | Working with JSON and CSV | I | py.file-handling, py.dicts | yes | How do you read a JSON file into a dict? (F); `json.load` vs `json.loads`? (F) | — | A JSON string parses into nested dict/list; csv rows parse into lists; dumping reverses it [S] |
| py.pickle-serialization | Pickling: saving Python objects to bytes | I | py.json-csv | yes | What is pickling and unpickling? (F); Why is unpickling untrusted data dangerous? (M) | q:py.q.pickling (promoted) | An object graph is flattened into a byte stream, stored, then rebuilt; a warning shows unpickling untrusted data runs code [S] |
| py.modules-imports | Modules, packages and import | B | py.functions | yes | What is a module? (F); `import x` vs `from x import y`? (F) | — | import locates a file, runs it once and binds a name; from-import binds one function directly [S] |
| py.packages | Packages and __init__.py | I | py.modules-imports | yes | Module vs package? (F); What does `__init__.py` do? (F) | — | A folder tree with __init__.py becomes a dotted import path package.sub.module resolved step by step [S] |
| py.name-main | `if __name__ == "__main__"` | B | py.modules-imports | yes | Why use `__name__ == "__main__"`? (F) | — | The same file run directly (__name__ is "__main__") vs imported (__name__ is the module name), guarding the demo code [S] |
| py.pip-venv | pip and virtual environments | B | py.modules-imports | yes | What is a virtual environment, why? (F); What is `requirements.txt`? (F) | — | A project folder gets its own site of packages while the global Python stays clean; requirements.txt reinstalls them [S] |
| py.circular-imports | Import caching and circular imports | A | py.packages | yes | What is a circular import and how do you fix it? (F/M) | — | Module A imports B which imports A back while A is half-loaded, causing an error; moving the import fixes it [M] |

### M11 Object-oriented Python
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| py.classes | Classes and objects | B | py.functions, py.dicts | yes | Class vs object? (F); What is OOP? (F) | — | A class blueprint stamps out several object instances, each with its own data [S] |
| py.init-and-self | __init__ and self | B | py.classes | yes | What is `__init__`? (F); What is `self`? (F); Is `__init__` a constructor? (M) | — | Calling Class() creates an empty object, passes it as self to __init__ which fills in attributes [M] |
| py.instance-vs-class-attributes | Instance vs class attributes | B | py.init-and-self | yes | Class vs instance variable? (F); Why does changing a class attribute affect all objects? (M) | — | Shared class attribute box versus per-object attribute boxes; changing the class one updates every object that has no own copy [M] |
| py.method-types | Instance, class and static methods | I | py.instance-vs-class-attributes | yes | `@classmethod` vs `@staticmethod` vs an instance method? (F); When do you use `cls`? (M) | — | Three method kinds called on an object: instance gets self, classmethod gets cls, staticmethod gets neither [S] |
| py.inheritance | Inheritance and method overriding | B | py.init-and-self | yes | What is inheritance? (F); Types of inheritance? (F) | — | A child class inherits parent methods and overrides one; the method lookup lights up which class answered [S] |
| py.super | super() | I | py.inheritance | yes | What does `super()` do? (F); Why call `super().__init__()`? (F) | — | A child __init__ calls super().__init__ and the parent's setup runs first, filling in shared attributes [S] |
| py.exception-hierarchy | Exception hierarchy: Exception vs BaseException | I | py.try-except, py.inheritance | yes | What is the base class of all exceptions? (F); Why catch `Exception` and not `BaseException`? (M) | — | A tree of exception classes: catching a parent also catches children, and BaseException sits above Exception [S] |
| py.custom-exceptions | Writing custom exceptions | I | py.exception-hierarchy, py.raise-exceptions, py.inheritance | yes | How do you create a custom exception? (F); What is the base class of all exceptions? (F); Why catch `Exception` and not `BaseException`? (S) | — | A custom subclass is defined and raised, then caught by name or by its parent class [S] |
| py.polymorphism | Polymorphism and duck typing | I | py.inheritance | yes | What is polymorphism? (F); What is duck typing? (F) | — | The same call speak() sent to Dog, Cat and a duck-like object each answer differently [S] |
| py.encapsulation | Encapsulation and _private / __mangled names | I | py.init-and-self | yes | Does Python have private variables? (F); `_x` vs `__x`? (F) | — | Attributes marked _x (convention) and __x (renamed _Class__x) are shown with access attempts outside the class [S] |
| py.properties | @property getters and setters | I | py.encapsulation | yes | What is `@property` and why use it instead of a getter method? (F) | — | Attribute-looking access x.age calls a hidden getter and setter that validates new values [S] |
| py.dunder-str-repr | __str__ vs __repr__ | I | py.init-and-self | yes | `__str__` vs `__repr__`? (F) | — | print(obj) and the REPL show different text: __str__ for readers, __repr__ for developers [S] |
| py.dunder-methods | Special methods and operator overloading | I | py.dunder-str-repr | yes | What are dunder (magic) methods? (F); How do you make `+` work for your class? (M) | — | `a + b` rewrites into a.__add__(b) and len(x) into x.__len__(), shown as dispatch arrows [S] |
| py.iterators | Writing an iterator (__iter__ / __next__) | I | py.iterables-iterators, py.dunder-methods | yes | How do you make a class iterable? (F); Iterator vs iterable? (F) | partial split of py.generators-and-iteration-protocol | A class with __iter__ and __next__ yields values as a for loop calls next each lap [M] |
| py.container-protocols | Container protocols: __len__, __getitem__, __contains__ | I | py.dunder-methods | yes | How do you make your class work with `len()` and `[]`? (F) | — | __len__, __getitem__ and __contains__ wire a custom class into len(), [], and `in` as calls route to dunder methods [M] |
| py.context-manager-protocol | Writing a context manager (__enter__/__exit__, contextlib) | A | py.context-managers, py.classes | yes | How do you write your own context manager? (F/M) | — | A class with __enter__ and __exit__ plugs into with; the order of setup, body and cleanup calls is traced [M] |
| py.contextlib-contextmanager | @contextmanager: a context manager from a generator | I | py.context-manager-protocol, py.generators-and-iteration-protocol | yes | How do you write a context manager with a generator? (F/M) | — | A generator with one yield splits into setup before and cleanup after, becoming a with-compatible manager [S] |
| py.eq-and-hash | __eq__ and __hash__ | A | py.dunder-methods, py.hashability | yes | Why define `__hash__` when you define `__eq__`? (M); Are instances hashable by default? (F) | — | Two equal-looking objects land in different set buckets until __hash__ matches __eq__ [M] |
| py.abstract-classes | Abstract base classes | I | py.inheritance | yes | What is an abstract class and how do you make one? (F) | — | Instantiating a class with unimplemented abstract methods is blocked; a subclass that fills them is allowed [S] |
| py.composition-vs-inheritance | Composition vs inheritance | I | py.inheritance | yes | What is the difference between "is-a" and "has-a"? (F); When prefer composition? (M) | — | Two diagrams: Car is-a Engine tree vs Car has-an Engine part, then swapping the engine part [S] |
| py.dataclasses | dataclasses | I | py.init-and-self, py.dunder-str-repr | yes | What is a `dataclass` and what does it save you from writing? (F); dataclass vs normal class vs namedtuple? (M) | — | Ten lines of boilerplate (init, repr, eq) collapse into a decorator plus field declarations [S] |
| py.namedtuple-enum | namedtuple | I | py.tuples, py.classes | yes | What is `namedtuple`? (F); tuple vs namedtuple? (F) | — | A tuple with named fields accessed by p.x instead of p[0] [S] |
| py.enums | Enum | I | py.classes | yes | When would you use an Enum? (F); Enum vs plain constants? (F) | — | A fixed set of named constants replaces magic numbers; comparison and iteration over members are shown [S] |
| py.mro-c3 | Multiple inheritance and the MRO | A | py.super | yes | What is the MRO? (F); What is the diamond problem? (M) | py.mro-c3 (keep as-is) | A diamond hierarchy with numbered arrows showing the lookup order computed for each class [M] |
| py.mixins | Mixins | A | py.mro-c3 | yes | What is a mixin and when is it better than inheritance? (F/M) | — | A small mixin class adds one capability (like logging) to unrelated classes through multiple inheritance, shown on the MRO line [S] |
| py.new-vs-init | __new__ vs __init__ | A | py.init-and-self | yes | `__new__` vs `__init__`? (F/M); Is `__init__` a constructor? (M) | q:py.q.init-vs-new | Instance creation timeline: __new__ allocates the object, then __init__ initialises it [S] |
| py.singleton-pattern | Singleton: one instance only | A | py.new-vs-init | yes | How do you implement a singleton in Python? (M); Why is a module a natural singleton? (M) | — | Repeated Class() calls all return the same object because __new__ caches the first instance [S] |
| py.everything-is-an-object | Everything is an object; type and class | I | py.classes | yes | What does "everything is an object" mean in Python? (F); What does `type(x)` return? (F) | — | Ints, functions and classes each shown as objects with type() arrows up the chain to type itself [M] |

### M12 Functions as values: closures, decorators, functools
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| py.closures | Closures | I | py.legb-scope, py.first-class-functions | yes | What is a closure, with a small example? (F); Why can an inner function use the outer variable? (M) | split from py.decorators-and-closures | An inner function carries a captured outer variable after the outer function has returned [M] |
| py.decorators-and-closures | Decorators | I | py.closures | yes | What is a decorator? (F); Write a timing decorator (M) | py.decorators-and-closures (keep as-is, narrowed to decorators; closure basics move to py.closures) | A function enters a wrapper box which adds behaviour before and after the call; @ syntax is shown as rebinding the name [M] |
| py.decorators-with-arguments | Decorators with arguments; functools.wraps | I | py.decorators-and-closures | yes | What is `functools.wraps` for? (F); How do you write a decorator that takes arguments? (M) | — | A three-layer onion: factory takes arguments, decorator takes the function, wrapper runs it; wraps keeps the metadata [M] |
| py.builtin-decorators | @staticmethod, @property and @lru_cache in use | I | py.decorators-and-closures, py.properties | yes | What does `@lru_cache` do? (F); What does `@staticmethod` do? (F) | — | @staticmethod, @property and @lru_cache each shown wrapping a function with their effect [S] |
| py.late-binding-closures | Late binding in closures | A | py.closures | yes | Why do all my lambdas in a loop return the same value? (M) | py.late-binding-closures (keep as-is) | Lambdas made in a loop all look up the loop variable at call time and see its final value; default-arg fix freezes each [M] |
| py.memoization | Caching results: memoization and lru_cache | I | py.recursion, py.decorators-and-closures | yes | What is memoization? (F); How do you speed up recursive Fibonacci? (M) | — | A call tree for fib(5) where repeated subcalls are replaced by cache hits [M] |

### M13 Memory and the runtime
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| py.memory-management-intro | How Python manages memory | I | py.names-objects-and-binding | yes | How does Python manage memory? (F); What is the private heap? (M) | partial split of py.python-memory-model-refcount-gc | A private heap fills with objects as names bind and unbind; the interpreter allocates and frees automatically [S] |
| py.python-memory-model-refcount-gc | Reference counting | I | py.memory-management-intro | yes | What is reference counting? (F); When is an object freed? (M) | py.python-memory-model-refcount-gc (keep as-is, narrowed to refcount) | Each object carries a counter that goes up as names bind and down as they vanish; at zero the object is freed [M] |
| py.garbage-collection-cycles | Garbage collector and reference cycles | A | py.python-memory-model-refcount-gc | yes | What is garbage collection in Python? (F); How are reference cycles handled? (M) | split from py.python-memory-model-refcount-gc | Two objects pointing at each other keep counts above zero until the collector finds the unreachable cycle and frees both [M] |
| py.bytecode-and-pyc | Source to bytecode to execution | I | py.what-is-python | yes | What are `.pyc` files? (F); What is the Python virtual machine? (M) | — | Source is compiled to bytecode steps saved in .pyc, then a virtual machine loop executes them one by one [M] |
| py.python-implementations | CPython vs other implementations | A | py.bytecode-and-pyc | yes | What is CPython? (F); CPython vs PyPy? (M) | — | One source file fed to different interpreters (CPython, PyPy) producing the same output by different routes [S] |

### M14 Concurrency
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| py.concurrency-basics | Concurrency vs parallelism; CPU-bound vs I/O-bound | I | py.functions | yes | Concurrency vs parallelism? (F); I/O-bound vs CPU-bound work? (F) | — | Timeline lanes: one worker interleaving tasks (concurrency) vs two workers truly at once (parallelism), with I/O waits shaded [M] |
| py.gil | The GIL | I | py.concurrency-basics, py.python-memory-model-refcount-gc | yes | What is the GIL? (F); Why does Python have a GIL? (M); Does the GIL make code thread-safe? (S) | py.gil (keep as-is) | Two threads compete for a single key; only the holder runs Python bytecode at any moment [M] |
| py.threading-basics | Threads with threading | I | py.gil | yes | How do you create a thread? (F); When do threads help in Python? (M) | — | Threads start from a main thread and overlap while one waits on I/O, with join waiting at the end [M] |
| py.race-conditions-locks | Race conditions and locks | I | py.threading-basics | yes | What is a race condition? (F); What does a lock do? (M); Lock vs RLock? (S) | — | Two threads read-modify-write one counter and lose an update; a lock serialises them and fixes it [M] |
| py.thread-queue | queue.Queue: safe hand-off between threads | I | py.race-conditions-locks | yes | What is the producer-consumer pattern? (F); Why use `queue.Queue` instead of a list? (M) | — | Producer threads put items into a queue and consumer threads take them out safely without manual locks [M] |
| py.multiprocessing-basics | Processes with multiprocessing | I | py.gil | yes | Threads vs processes in Python? (F); How bypass the GIL? (M) | q:py.q.threads-vs-processes | Separate processes each with their own memory and interpreter run in parallel on different cores [S] |
| py.concurrent-futures | ThreadPoolExecutor and ProcessPoolExecutor | I | py.threading-basics, py.multiprocessing-basics | yes | What is a thread pool? (F); What is a Future? (M) | — | A pool of workers takes submitted tasks from a line and hands back futures that fill with results [S] |
| py.asyncio-event-loop | The asyncio event loop | A | py.generators-and-iteration-protocol, py.concurrency-basics | yes | What is asyncio and why use it? (F); What is the event loop? (M) | py.asyncio-event-loop (keep as-is) | One loop cycles through tasks; when one hits await it yields and another runs [M] |
| py.async-await | async def, await and gather | I | py.asyncio-event-loop | yes | What does `await` do? (F); `async` vs threads? (M) | — | Coroutines awaited in sequence vs gathered together, with a timeline showing total time shrink [M] |
| py.asyncio-blocking-pitfalls | Never block the event loop | A | py.async-await | yes | What happens if you call `time.sleep` inside a coroutine? (M); How do you run blocking code in asyncio? (S) | — | A blocking call inside a coroutine freezes the whole loop timeline; moving it to a thread or async version frees it [M] |

### M15 Deep internals and tooling
| id | title | lvl | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| py.dict-internals | How dicts work (hash tables) | A | py.hashability | yes | Are dicts ordered? (F); How does a dict work internally? (M) | py.dict-internals (keep as-is) | A key is hashed to a slot in a table array; collisions probe to the next slot; resize doubles the table [M] |
| py.list-internals | How lists work (dynamic arrays) | A | py.lists | yes | List vs linked list? (F); Why is `append` amortised O(1)? (M) | py.list-internals (keep as-is) | A dynamic array of pointers fills, then over-allocates and copies into a bigger block when full [M] |
| py.time-complexity-builtins | Time complexity of list, dict and set operations | I | py.lists, py.dicts, py.sets | yes | Complexity of `in` on a list vs a set? (F); Cost of `list.insert(0, x)`? (M) | — | Bars of steps for `in` on list vs set and insert(0) vs append as input size grows [M] |
| py.descriptors | Descriptors | A | py.properties, py.dunder-methods, py.instance-vs-class-attributes | yes | How does `@property` work underneath? (S) | py.descriptors (keep as-is) | Attribute access on an instance triggers __get__ of an object stored on the class, shown as a call chain [M] |
| py.attribute-lookup | How attribute lookup works | A | py.instance-vs-class-attributes, py.mro-c3 | yes | `__getattr__` vs `__getattribute__`? (M); In what order does Python look up `obj.attr`? (M) | — | obj.attr lookup arrow tries the instance dict, then the class and parent chain, then __getattr__ [M] |
| py.slots | __slots__ | A | py.instance-vs-class-attributes | yes | What does `__slots__` do? (M) | py.slots (keep as-is) | An instance with a per-object dict box vs one with fixed slots, and assigning a new attribute is rejected [S] |
| py.metaclasses | Metaclasses | A | py.init-and-self, py.everything-is-an-object | yes | What is a metaclass? (S) | py.metaclasses (keep as-is) | Class statement is run by a metaclass that builds the class object, just as a class builds instances [M] |
| py.testing-basics | Testing with unittest and pytest | I | py.functions, py.try-except | yes | What is a unit test? (F); `unittest` vs `pytest`? (M) | — | A test function calls code and an assertion turns red or green; pytest collects several and reports [S] |
| py.type-hints-deep | Typing: Optional, Union, generics and mypy | I | py.docstrings-type-hints | yes | Are type hints enforced at runtime? (F); What is `mypy`? (F) | — | Annotations Optional[int] and list[str] shown on signatures, then a checker flags a wrong call while runtime ignores it [S] |
| py.pep8-and-style | PEP 8 and Pythonic style | B | py.functions | yes | What is PEP 8? (F) | — | An ugly snippet is rewritten step by step into PEP 8 style (names, spacing, line length) [S] |
| py.pythonic-idioms | Pythonic idioms | I | py.list-comprehensions, py.unpacking | yes | What does "Pythonic" mean? (F); Give an example of un-Pythonic code and its fix (F) | — | Clunky index loops morph into enumerate, zip, comprehensions and unpacking, side by side [S] |
| py.performance-profiling | Measuring speed: timeit and cProfile | A | py.functions | yes | How do you find why Python code is slow? (F/M); `timeit` vs `time.time`? (M) | — | timeit stopwatch on two versions, then cProfile highlights the function eating most time in a call tree [M] |

## Counts
Total concepts: 151. Level B: 59, I: 70, A: 22. Animated (anim yes): 151 (100%); anim no: 0. Questions-only items: 47. (Revised under the 2026-12-03 owner overrides: no cap, 100% animated.)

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
| py.q.docstring-vs-comment | Docstring vs comment? |
| py.q.python-memory-leaks | Can Python leak memory despite the GC? |
| py.q.wsgi-vs-asgi | WSGI vs ASGI (short definition only, no web domain content). |
| py.q.is-none | Why `x is None` rather than `x == None`? |
| py.q.empty-vs-none | Empty list vs None as a default? |
| py.q.hash-of-tuple-vs-list | Why is a tuple hashable but a list not? |
| py.q.python-keywords | What are keywords and reserved words? |
| py.q.dict-ordering | Are dicts ordered? |
| py.q.set-vs-frozenset | Set vs frozenset? |
| py.q.exception-vs-error | Exception vs Error vs Warning? |
| py.q.finally-with-return | What happens when `try` returns and `finally` also returns? |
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

## Override revision (2026-12-03 owner overrides)
Rules applied: no concept ceiling; anim = yes for every concept, with an `animation idea` column and a size tag ([S] under 1 min, [M] 1-3 min; no [L] needed, every idea is one mechanism).
- Restored as concepts (all had been merged or demoted only to meet the cap / 60% animation target): comments-and-indentation, short-circuit, membership-and-search, any-all-sum, copying-collections-basics, arg-unpacking-in-calls, identity-id, tuple-immutability-gotcha, match-statement, iterators, itertools-basics, generator-send-yield-from, exception-hierarchy, eafp-vs-lbyl, pathlib-os, packages, circular-imports, mixins, new-vs-init, builtin-decorators, functools-partial, concurrent-futures, attribute-lookup, type-hints-deep, pythonic-idioms, performance-profiling, python-implementations.
- Added (senior- or interview-valued, atomic): py.bytes-and-encoding, py.string-building-join, py.sort-stability, py.pickle-serialization, py.container-protocols, py.contextlib-contextmanager, py.enums (py.namedtuple-enum is now namedtuple only; id kept), py.singleton-pattern, py.thread-queue, py.asyncio-blocking-pitfalls.
- Question items promoted to concepts and removed from the Questions-only list: string-concat-vs-join, pickling, eafp-vs-lbyl, pathlib/os-path, circular-import, mixin, functools-partial, cpython-vs-pypy, thread-pool, getattr-vs-getattribute, find-slow-code, match-case, indentation-and-comments, tuple-with-mutable-item, shallow-copy-list-slicing, yield-from, first-n-of-generator, in-set-vs-list, type-hints-enforced. py.q.init-vs-new is kept (existing permanent id) and mapped from py.new-vs-init. Pure comparison/definition Q&A items stay question-only.
- Retitled (ids unchanged): py.custom-exceptions (now just writing custom exceptions; hierarchy is py.exception-hierarchy), py.namedtuple-enum (namedtuple).
- Prerequisites remain a DAG over ids that exist earlier in the list; no cross-domain prerequisites. The Review notes above describe the earlier capped revision and are superseded where they conflict (animation target, cuts, counts).
- Final counts: see Counts (B/I/A computed from the table); anim yes = total.
- Final: 151 concepts (B 59 / I 70 / A 22); anim yes 151.

## Change log
Every change to this list after it was finalised: new concepts, changed prerequisites, retired rows. Newest last. Sessions read this before building.
- 2026-12-05: `py.is-vs-equals` prereqs `—` → `py.names-objects-and-binding`; `py.identity-id` prereqs + `py.is-vs-equals` (both lessons rely on them).
- 2026-12-05: `py.context-managers` prereqs + `py.file-handling` (matches the row; folder updated).
