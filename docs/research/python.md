# Python — curated concept priorities for Backward Propagation

> Research notes, 2026-11-28. Method caveat: 26 web searches ran before the shared search budget ran out. WebFetch could not reach any external host from this session (dev.to, roadmap.sh, toptal.com, luminousmen.com all failed DNS), so the evidence comes from search-result summaries and not full page reads. No Reddit or HN thread was returned directly; Reddit/ExperiencedDevs sentiment is second-hand, via articles that quote those threads. Frequency counts ("~N/12 sources") are over the roughly 12 distinct question lists and guides seen in results (Toptal, roadmap.sh, CodeSignal, DataCamp, Workable, Glassdoor aggregations, secondtalent, techinterview.org, coddy.tech, EPAM Anywhere, golinuxcloud, Udacity, interviewprep/superfastpython for asyncio). Where a ranking is **[judgment]** it is my own expert call. **[src]** means it is backed by the sources.

Existing IDs (do not re-create): `py.gil`, `py.decorators-and-closures`, `py.generators-and-iteration-protocol`, `py.mutable-default-args`, `py.python-memory-model-refcount-gc`.

## Review (2026-11-28, audience: 20–50 LPA)

Reviewed for Indian SDE-2 / senior / service-company-senior candidates (roughly 2–8 years).

- **Tier 1 is now 24** (was 22): demoted `py.comprehensions-and-generator-expressions` to Tier 2 (#21, a chapter of the generators lesson plus questions); promoted `py.classes-instances-and-new-vs-init` (#23, OOP basics asked in nearly every round), `py.thread-safety-and-race-conditions` (#24, Short, the standard GIL follow-up) and `py.list-internals-and-complexity` (#25, list/tuple/set/dict and Big-O, a top screening question).
- Moved `py.async-generators-and-async-iteration` to Tier 3 and `py.descriptors-advanced-orms` to Skip: too specialised.
- **Flagships:** `py.attribute-lookup-and-descriptors` is no longer a flagship (Standard-plus; full descriptor protocol only as a closing chapter). Flagships are now hashing-and-dict-internals, mro-and-super, asyncio-event-loop, threads-vs-processes-vs-asyncio.
- All **[judgment]** / **[src thin]** tags are replaced with `[judgment → confirmed]` or `[judgment → revised: ...]`. Promoted/demoted entries leave a one-line stub at their old number so cross-references (`T2 #n`) still resolve.
- Facts: one correction (3.13 GC was three-generation, not young + old); the rest verified or marked Unverified in the final list at the end of the file.
- Tier 1 items are read in this order of authoring priority as listed in the file; no existing ID (`py.gil`, `py.mutable-default-args`, `py.decorators-and-closures`, `py.generators-and-iteration-protocol`, `py.python-memory-model-refcount-gc`) was touched.

---

## 1. Summary

- Python interviews probe three layers. (a) The **object model**: names bind to objects, mutability, identity vs equality, call-by-sharing, copying. (b) The **data model / protocols**: dunders, iteration, context managers, descriptors, hashing. (c) **Runtime and concurrency**: GIL, threads vs processes vs asyncio, refcount + GC. Nearly every source covers (a) and (c); (b) separates mid-level from senior candidates. **[src]**
- The single most-repeated senior question is "async vs threads vs processes, and why", which is now asked as a trade-off rather than "define the GIL". **[src: dev.to/alanwest, Educative, secondtalent, Glassdoor]**
- "Gotcha" topics (mutable defaults, late-binding closures, `is` vs `==`/small-int cache, shallow copies) are high-frequency but **cheap**. They work best as short animations or questions, not 20-minute lessons. Practitioners call pure trivia weak signal, so lessons should teach the *mechanism* that makes the gotcha predictable. **[src + judgment → confirmed]**
- Currency matters. Free-threading (PEP 703; experimental in 3.13, **officially supported but opt-in in 3.14** via PEP 779, binary `python3.14t`), the specializing interpreter (3.11, PEP 659), the experimental copy-and-patch JIT (3.13, PEP 744, off by default), TaskGroup/`except*` (3.11) and `forkserver` becoming the POSIX default start method (3.14) signal current knowledge. **[src for 3.13/3.14 FT and JIT; others from my knowledge]**
- Metaclasses and deep bytecode detail are over-represented in syllabi relative to how often they are asked. Teach `__init_subclass__` and descriptors instead, and treat metaclasses as Tier 3. **[src: Tim Peters quote via Real Python; judgment → confirmed]**

---

## 2. Tiers

Entry format: **ID — Title**. Why · Probes · Misconceptions · Animation angle (+ worthiness) · Prereqs.

### Tier 1 — Must-have (24 after review; the original 22 minus comprehensions, plus #23-#25)

#### 1. `py.names-objects-and-binding` — Names, objects and assignment (everything is a reference)
- **Why:** This is the foundation under pass-by-sharing, aliasing, mutable defaults, copying and `is`. Explicitly or implicitly, it shows up in ~9/12 lists ("are arguments passed by value or reference?", "mutable vs immutable"). **[src]**
- **Probes:** `a = b = []` then `a.append(1)`; `x += 1` on int vs list; what `id()` means; rebinding vs mutating.
- **Misconceptions:** "variables are boxes holding values"; "`=` copies"; "`+=` always creates a new object" (it calls `__iadd__`, which mutates lists in place).
- **Animation:** two panels, a *namespace* (name labels) and a *heap* (object cells with type, refcount and value). Arrows rebind on `=`. Mutation edits the cell while arrows stay put. Then the `t = ([],); t[0] += [1]` trap: it raises TypeError *and* mutates. **Strongly animation-worthy** (pure state diagram).
- **Prereqs:** none. This is the root concept.

#### 2. `py.mutability-and-immutability` — Mutable vs immutable types (and why tuples can still change)
- **Why:** ~8/12 lists ask "difference between list and tuple" or "mutable vs immutable". **[src]**
- **Probes:** a tuple containing a list; why strings are immutable (hashing, interning, safety); `frozenset`; performance of `str +=` in a loop.
- **Misconceptions:** "immutable means deeply immutable"; "a tuple is just a read-only list" (it is a fixed-size record and hashable only if its items are).
- **Animation:** a heap view where an immutable op creates a new cell and moves the arrow, while a mutable op edits in place. Tuple-of-list: the outer cell is locked but the inner cell can still change. Medium length, and it can merge chapters with #1. **Worthy, short (4–6 min).**
- **Prereqs:** `py.names-objects-and-binding`.

#### 3. `py.call-by-sharing` — Argument passing: call-by-sharing (pass-by-object-reference)
- **Why:** this is a classic "by value or by reference?" question, seen in ~7/12 lists. Sources disagree on wording, so the *mechanism* answer wins. **[src: freeCodeCamp, UVM notes, Real Python]**
- **Probes:** a function that appends vs one that reassigns its param; returning vs mutating; immutability as a defensive design choice.
- **Misconceptions:** "immutables are passed by value, mutables by reference" (wrong: it is always assignment of a reference).
- **Animation:** caller frame and callee frame side by side. The parameter name gets a *copy of the arrow*, never a copy of the object. Show both branches (mutate vs rebind). **Worthy, short.**
- **Prereqs:** #1, #2.

#### 4. `py.identity-vs-equality` — `is` vs `==`, interning and the small-int cache
- **Why:** a recurring "subtle" differentiator question (finxter, Python mailing lists, riptutorial); ~6/12 lists. **[src]**
- **Probes:** `257 is 257` in REPL vs in a script (constant folding and co_consts dedup); `is None` idiom; `__eq__` override; string interning of identifier-like literals; `SyntaxWarning: "is" with a literal` (3.8+).
- **Misconceptions:** "`is` is a faster `==`"; "the cache is part of the language" (CPython detail, -5..256); "all strings are interned".
- **Animation:** a heap with a pre-allocated small-int strip (-5..256) whose cells are marked immortal (PEP 683, 3.12+). Show `a=256; b=256` sharing a cell, then `a=257; b=257` getting separate cells at runtime vs the same constant in one code object. **Worthy, short (5 min).**
- **Prereqs:** #1.

#### 5. `py.shallow-vs-deep-copy` — Shallow vs deep copy (`copy`, slicing, `dict.copy`, `__deepcopy__`)
- **Why:** described in search results as "the most common topic" among copy-related questions; ~8/12 lists. **[src]**
- **Probes:** `[[0]*3]*3` grid bug; `list(x)`/`x[:]`/`x.copy()` all shallow; `deepcopy` memo dict for cycles; customizing with `__copy__`/`__deepcopy__`.
- **Misconceptions:** "slicing makes an independent copy"; "deepcopy is always safe" (it is slow, copies things you didn't intend, and can't copy some objects like locks).
- **Animation:** an object graph cloned at depth 1 vs a full recursive walk with a memo table that breaks a cycle. The `[[0]*3]*3` row-aliasing reveal. **Very animation-worthy.**
- **Prereqs:** #1, #2.

#### 6. `py.mutable-default-args` — (EXISTS) Mutable default arguments
- Keep it. Frequency ~7/12, and it is the canonical gotcha. Ensure it links to #1 and #10 (defaults evaluated once at `def` time, stored on `func.__defaults__`).

#### 7. `py.scope-legb-and-closures` — Scope: LEGB, `global`/`nonlocal`, and compile-time scope decisions
- **Why:** LEGB is called out in senior guides (dev.to "Cracking the senior Python interview", coddy). `UnboundLocalError` is a classic burn. ~6/12. **[src]**
- **Probes:** why `x += 1` inside a function raises UnboundLocalError when `x` is global; `nonlocal`; class body scope not enclosing methods; comprehension scope (3.12 PEP 709 inlining keeps semantics the same).
- **Misconceptions:** "scope is decided at runtime line-by-line" (the compiler classifies a name as local if it is assigned *anywhere* in the function); "class bodies are enclosing scopes".
- **Animation:** the compiler pass marks names as LOCAL/FREE/GLOBAL, then the runtime lookup walks L→E→B rings. Cells for free variables. **Worthy.** Coordinate with existing `py.decorators-and-closures` so cell objects are taught once (here), and decorators reuse it.
- **Prereqs:** #1.

#### 8. `py.late-binding-closures` — Late-binding closures (the lambda-in-a-loop trap)
- **Why:** search results call it the "classic late-binding trap"; CodeQL even has a lint rule. ~5/12. **[src]**
- **Probes:** `[lambda: i for i in range(3)]`; fixes (`i=i` default, `functools.partial`, factory function); same bug with threads/callbacks.
- **Misconceptions:** "it's a lambda bug" (it is a shared cell / no block scope).
- **Animation:** three function objects all pointing to *one* cell whose value advances to 2. The fix shows three separate cells or defaults. **Worthy but short (4 min).** It could also be a chapter in #7. **Recommendation: a separate ID, because interviewers ask it as a standalone question.**
- **Prereqs:** #7.

#### 9. `py.decorators-and-closures` — (EXISTS)
- Frequency ~9/12 (generic "what is a decorator"). Ensure coverage of `functools.wraps`, decorators with arguments (three-level nesting), class decorators, and stacking order (bottom-up application, top-down call).

#### 10. `py.functions-are-objects` — First-class functions: `def` at runtime, defaults, `*args/**kwargs`, keyword-only and positional-only params
- **Why:** signature questions (`*args`/`**kwargs`) appear in ~8/12 lists; `/` and `*` markers are a newer-signal probe. **[src + judgment → confirmed]**
- **Probes:** argument binding order; `def f(a, /, b, *, c)`; unpacking at call site; what `def` executes (it creates a function object, evaluates defaults and binds the name).
- **Misconceptions:** "`*args` is a list" (tuple); "defaults are re-evaluated per call".
- **Animation:** the argument-binding algorithm. Positional slots fill, then keywords match, then leftovers go to `*args`/`**kwargs`, with errors shown. **Moderately worthy.** Better as 5-min lesson plus questions.
- **Prereqs:** #1.

#### 11. `py.generators-and-iteration-protocol` — (EXISTS)
- ~9/12 (generators, `yield`, list comprehension vs generator expression). Ensure it covers `iter()`/`next()`/StopIteration, iterable vs iterator (single-pass exhaustion), `yield from`, `send`/`close`, and the generator frame being suspended on the heap.

#### 12. `py.comprehensions-and-generator-expressions` — MOVED to Tier 2 #21 (a chapter of the generators lesson + questions)

#### 13. `py.dunder-methods-data-model` — The Python data model: special methods and protocols
- **Why:** Fluent Python ch.1 is "The Python Data Model"; "magic methods / `__str__` vs `__repr__`" appear in ~8/12. **[src]**
- **Probes:** how `len(x)`, `x[i]`, `for`, `in`, `+` and `bool(x)` dispatch to dunders (looked up on the *type*, not the instance); `__repr__` vs `__str__`; returning `NotImplemented` vs raising it; reflected ops (`__radd__`); truthiness fallback (`__bool__` → `__len__`).
- **Misconceptions:** "`__init__` is the constructor" (`__new__` creates the object); "setting `obj.__len__` changes `len(obj)`" (implicit lookup bypasses the instance).
- **Animation:** syntax → dunder dispatch table, with `a + b` trying `a.__add__`, getting NotImplemented, then trying `b.__radd__`. The `in` operator's fallback chain (`__contains__` → `__iter__` → `__getitem__`). **Very worthy.**
- **Prereqs:** #1.

#### 14. `py.hashing-and-dict-internals` — Hashing, `__hash__`/`__eq__` contract, and how dict/set work (compact dict)
- **Why:** "why can't a list be a dict key" and "how is dict implemented" recur (~7/12). The compact-dict design (Hettinger, CPython 3.6; ordering guaranteed 3.7) is a classic deep follow-up. **[src: python-dev threads]**
- **Probes:** equal objects must have equal hashes; defining `__eq__` sets `__hash__ = None`; mutable key corruption; `hash(1)==hash(1.0)==hash(True)` collisions (`{1: 'a', True: 'b'}` → one key); average O(1) / worst O(n); hash randomization for str (PYTHONHASHSEED); resize at ~2/3 load.
- **Misconceptions:** "dicts are unordered" (ordered since 3.7); "hash equality means equal"; "sets are ordered".
- **Animation:** the compact layout (sparse index array + dense entries array). Show insert (hash → mask → probe with perturbation), lookup comparing hash then `is` then `==`, delete leaving DKIX_DUMMY, resize compacting. Then a mutated-key "lost forever" scene. **Flagship animation candidate (12–18 min). Review: keep, but front-load `__hash__`/`__eq__`, dict ordering and why keys must be hashable; probing/resize detail comes after.**
- **Prereqs:** #13, #2.

#### 15. `py.attribute-lookup-and-descriptors` — Attribute lookup, descriptors, properties and method binding
- **Why:** senior-differentiator; luminousmen lists "what are descriptors, and how do they differ from decorators?"; dev.to stresses the attribute lookup chain and `__getattr__` vs `__getattribute__`. ~5/12, but heavy at senior level. **[src]**
- **Probes:** data vs non-data descriptor precedence; why an instance attribute can shadow a method but not a property; how `self` gets bound (functions are non-data descriptors → bound method); `staticmethod`/`classmethod` as descriptors; `__set_name__`; `__getattr__` only on miss.
- **Misconceptions:** "methods are stored on instances"; "`@property` is special syntax" (it's just a data descriptor); "`__getattr__` is called for every access".
- **Animation:** `type(obj).__mro__` scan for a data descriptor → `obj.__dict__` → non-data descriptor/class attr → `__getattr__`. Animate `obj.method` producing a bound-method object that wraps function + self. **Very worthy. Review: scoped down to Standard-plus (8–10 min) for this audience: lookup order, `@property`, method binding and `staticmethod`/`classmethod`; the full descriptor protocol (`__set_name__`, ORM use) is a closing chapter, not the centre.**
- **Prereqs:** #13, `py.mro-and-super`.

#### 16. `py.mro-and-super` — MRO (C3 linearization) and cooperative `super()`
- **Why:** "multiple inheritance / diamond problem / MRO" is in ~6/12 lists and senior guides. **[src: docs howto/mro]**
- **Probes:** compute the MRO for a diamond; `super()` follows the *instance's* MRO, not the static parent; `**kwargs` passthrough in cooperative `__init__`; `TypeError: Cannot create a consistent MRO`; mixins.
- **Misconceptions:** "`super()` calls the parent class"; "Python does depth-first left-to-right" (that was the classic-class order in Py2).
- **Animation:** a class DAG, then the C3 merge step by step (heads and tails lists), then a `super().__init__()` chain hopping along the linearization. **Very worthy (algorithmic, visual).**
- **Prereqs:** #13.

#### 17. `py.context-managers` — Context managers: `with`, `__enter__`/`__exit__`, `contextlib`
- **Why:** ~7/12 lists; universal in practice. **[src: contextlib docs]**
- **Probes:** what `__exit__` receives and how a truthy return suppresses exceptions; `@contextmanager` generator must re-raise or it swallows; `ExitStack`; `suppress`; async `async with`; the desugared try/finally.
- **Misconceptions:** "`with` is only for files"; "`__exit__` returning anything suppresses" (only truthy); forgetting `try/finally` around `yield` in `@contextmanager`.
- **Animation:** the desugaring of `with`, an exception path vs normal path, and a `@contextmanager` generator paused at `yield` with the exception thrown in via `gen.throw`. **Worthy (8–10 min).**
- **Prereqs:** `py.generators-and-iteration-protocol`, `py.exceptions-and-exception-groups`.

#### 18. `py.gil` — (EXISTS)
- ~10/12; the single most frequent runtime question. Ensure it covers the 3.13/3.14 free-threaded build (PEP 703/779, `python3.14t`, `sys._is_gil_enabled()`), the switch interval (`sys.getswitchinterval`, 5 ms default), GIL released on blocking I/O and by C extensions, and that the GIL does **not** make user code thread-safe (`x += 1` is not atomic).

#### 19. `py.threads-vs-processes-vs-asyncio` — Choosing a concurrency model: threads, processes, asyncio (and free-threading)
- **Why:** the most-cited senior trade-off question ("when to reach for async, threads or processes, and why"). **[src: dev.to/alanwest, Educative, Udacity, secondtalent]**
- **Probes:** CPU-bound vs I/O-bound; `concurrent.futures` executors; process cost (pickling, memory); asyncio as single-threaded cooperative multitasking; how 3.14 free-threading and subinterpreters (PEP 734 `concurrent.interpreters`, `InterpreterPoolExecutor`, 3.14) change the answer.
- **Misconceptions:** "asyncio makes code parallel"; "threads are useless in Python"; "multiprocessing is always faster for CPU work" (overhead dominates small tasks).
- **Animation:** a timeline lane chart. The same workload (I/O-heavy, then CPU-heavy) runs under 4 models: threads+GIL, processes, asyncio, and free-threaded threads. Show where waiting overlaps and where CPU serializes. **Flagship and highly animation-worthy.** This is the decision lesson, and #18/#20/#21 are mechanism lessons.
- **Prereqs:** `py.gil`, `py.asyncio-event-loop`.

#### 20. `py.asyncio-event-loop` — asyncio internals: coroutines, the event loop, tasks and `await`
- **Why:** Glassdoor has "How does the event loop work in Python?"; dedicated question banks (superfastpython 150+, interviewprep). The secondtalent 2026 guide claims "the GIL, the event loop and the ORM" dominate senior backend talks. **[src]**
- **Probes:** coroutine vs Task (`create_task` schedules; bare coroutine does nothing until awaited); `await` yields control only at suspension points; blocking the loop with `time.sleep`/CPU work → `run_in_executor`/`asyncio.to_thread`; `gather` vs `TaskGroup` (3.11; cancels siblings on failure); fire-and-forget tasks being GC'd (keep references); `asyncio.timeout` (3.11).
- **Misconceptions:** "`async def` runs concurrently by itself"; "await always switches tasks"; "swallowing `CancelledError` is fine" (it breaks TaskGroup/timeout).
- **Animation:** a ready queue plus a selector/epoll, with coroutine frames suspended on futures. Step a loop iteration (run ready callbacks → poll I/O → wake futures). Then a starvation scene where one blocking call freezes every other lane. **Flagship (15–20 min).**
- **Prereqs:** `py.generators-and-iteration-protocol` (coroutines grew out of generators), #19 optional.

#### 21. `py.python-memory-model-refcount-gc` — (EXISTS)
- ~7/12 ("how does Python manage memory"). Ensure: refcount + cyclic generational GC (**3.13 and earlier: three generations**; the incremental GC with two generations (young + old) was tried in 3.13 betas and reverted before 3.13.0, and shipped in **3.14**. **Corrected:** the earlier note said 3.13 was young + old, which was wrong. Unverified: whether it stays in later 3.14.x patch releases, check What's New and the release notes), `__del__` and cycles, `weakref`, pymalloc arenas/pools (≤512 B) vs mimalloc in free-threaded builds, immortal objects (PEP 683, 3.12), why RSS doesn't shrink.

#### 22. `py.exceptions-and-exception-groups` — Exceptions: hierarchy, `try/except/else/finally`, chaining, `ExceptionGroup`/`except*`
- **Why:** error handling is in ~7/12 lists; `else`/`finally` semantics and bare `except` are classic probes. `except*` (3.11, PEP 654) is new-signal and ties to TaskGroup. **[src + judgment → confirmed]** (exception groups are one closing chapter, not the centre)
- **Probes:** `finally` with `return` overriding exceptions (3.14 warns via PEP 765); `raise ... from` vs implicit `__context__`; `BaseException` vs `Exception` (why not to catch `KeyboardInterrupt`); EAFP vs LBYL; custom exception hierarchies; `add_note` (3.11).
- **Misconceptions:** "`else` runs if no exception *in the whole function*"; "bare `except:` is just `except Exception`"; "`finally` can't change control flow".
- **Animation:** control-flow paths lit up through try/except/else/finally for 4 cases, plus a traceback chain ("During handling…" vs "The above exception was the direct cause"). An exception group splitting through `except*` clauses. **Worthy (8–10 min).**
- **Prereqs:** none.


#### 23. `py.classes-instances-and-new-vs-init` — Classes and instances: `__new__` vs `__init__`, class vs instance attributes, instance/class/static methods, `type()` [promoted from Tier 2 #1]
- **Why:** "`__new__` vs `__init__`" and "class vs instance variable" appear in ~5/12. **[src]**
- **Probes:** a shared class-level list as a bug; singletons via `__new__`; immutable subclass (`class Upper(str)` must use `__new__`); `type(name, bases, ns)`.
- **Misconceptions:** "instance assignment changes the class attribute".
- **Animation:** `C(...)` → `type.__call__` → `__new__` returns the object → `__init__` fills it. Class and instance `__dict__`s side by side. **Worthy, medium.**
- **Prereqs:** T1 #13, #15.
- **Review note:** OOP basics are asked in nearly every Indian product/service-company round (class vs instance variables, `@classmethod` vs `@staticmethod`, `__new__` vs `__init__`, singletons). Standard size (5-8 min). **[judgment → revised: promoted to Tier 1]**

#### 24. `py.thread-safety-and-race-conditions` — Thread safety in Python: atomicity, locks, queues (with and without the GIL) [promoted from Tier 2 #7; Short, links `cs.race-conditions-critical-sections`]
- **Why:** follows the GIL question ("so is my code thread-safe?"). Free-threading makes this more important. **[judgment → revised: promoted to Tier 1 (Short); "is my threaded code safe?" is the standard follow-up to the GIL question and asked at every level]**
- **Probes:** `counter += 1` race (LOAD/ADD/STORE across a switch); `Lock`, `RLock`, `Condition`, `queue.Queue`; which builtin ops are effectively atomic (and why relying on that is fragile); per-object locks on builtins in free-threaded 3.13+.
- **Misconceptions:** "the GIL means no races"; "list.append is atomic, so my compound logic is too".
- **Animation:** two threads interleaving bytecodes on a shared counter, with a lost update, then a lock fixing it. **Very worthy, short-medium.**
- **Prereqs:** `py.gil`, T2 #9 (optional).

#### 25. `py.list-internals-and-complexity` — list/tuple/set/dict/deque: when to use which, time complexity and over-allocation [promoted from Tier 2 #12]
- **Why:** "list vs tuple vs set vs dict, when to use each" appears in ~6/12 lists. Complexity matters in coding rounds. **[src]**
- **Probes:** amortized append (geometric over-allocation); `insert(0)`/`pop(0)` O(n) → `collections.deque`; `x in list` O(n) vs set O(1); `heapq`; `bisect`.
- **Misconceptions:** "lists are linked lists"; "`list.pop()` and `list.pop(0)` cost the same".
- **Animation:** a dynamic array growing with a capacity bar, element shifts on insert(0) vs a deque block ring. **Worthy (6–8 min).**
- **Prereqs:** T1 #14.
- **Review note:** "list vs tuple vs set vs dict" plus Big-O of each is among the most common screening questions and also feeds coding rounds. Standard (6-8 min). **[src → promoted to Tier 1]**

### Tier 2 — Strong (17 after review: minus #1, #7, #12 promoted and #14 demoted, plus #21 comprehensions)

#### 1. `py.classes-instances-and-new-vs-init` — PROMOTED to Tier 1 #23

#### 2. `py.slots-and-object-layout` — `__slots__`, instance `__dict__`, and memory layout
- **Why:** an "interview essential" per several posts; one python-ideas benchmark showed ~512 B → ~200 B per instance. ~4/12. **[src]**
- **Probes:** what you lose (dynamic attributes, `__weakref__` unless listed); inheritance pitfalls (a parent without slots still has a dict); `@dataclass(slots=True)` (3.10); slots are descriptors. Note: 3.11+ already shrank plain instances via "managed dicts", so the gap is smaller than in old benchmarks **[my knowledge; verify]**.
- **Misconceptions:** "slots are mainly for speed"; "slots make the class immutable".
- **Animation:** instance memory blocks (header + dict pointer → hash table) vs fixed slot offsets with member descriptors on the class. **Worthy, short-medium.**
- **Prereqs:** T1 #14, #15.

#### 3. `py.dataclasses-namedtuple-attrs` — Record types: dataclass vs NamedTuple vs TypedDict vs attrs/pydantic
- **Why:** "when to use dataclass vs namedtuple" is common in modern lists (~4/12). **[src]**
- **Probes:** `field(default_factory=list)` (mutable default again); `frozen=True` and hashing; `eq`/`order`; `__post_init__`; pydantic = validation at runtime vs dataclass = none.
- **Misconceptions:** "dataclasses validate types".
- **Animation:** low value as motion. **Better as short text + comparison table + questions.** **[judgment → confirmed]** (Tier 2, question-only)
- **Prereqs:** T2 #2, `py.mutable-default-args`.

#### 4. `py.abc-and-protocols` — Duck typing, ABCs and `typing.Protocol` (nominal vs structural)
- **Why:** an OOP-depth probe for seniors (Udacity); Protocol (PEP 544) is the modern answer. ~4/12. **[src thin; judgment → confirmed: Tier 2, short text + questions]**
- **Probes:** `collections.abc` and `__subclasshook__`; `isinstance` with `runtime_checkable`; why Protocol is preferred for typing third-party objects.
- **Misconceptions:** "ABCs are required for interfaces"; "Protocol is checked at runtime".
- **Animation:** two matching paths, "is it registered/inherited?" vs "does it have these methods?". **Medium. Could be short text.**
- **Prereqs:** T1 #13.

#### 5. `py.type-hints-and-generics` — Type hints in practice: generics, TypeVar/PEP 695, variance, `Any` vs `object`, annotations evaluation
- **Why:** type hints appear in 2025/26 lists (techinterview.org title lists "type hints"). Used daily, and they matter in senior code review. **[src + judgment → confirmed: Tier 2; scope to everyday typing, keep variance to one chapter]**
- **Probes:** hints are not enforced at runtime; `list[int]` vs `Sequence[int]` (invariance vs covariance); `Optional`/`X | None`; PEP 695 `def f[T](x: T) -> T` (3.12); 3.14 deferred evaluation of annotations (PEP 649/749).
- **Misconceptions:** "hints make Python faster or safer at runtime"; "`list[Base]` accepts `list[Derived]`".
- **Animation:** a variance demo (a list of Cats passed as a list of Animals, then a Dog appended, then the crash). **Medium. A good 6–8 min lesson.**
- **Prereqs:** T2 #4.

#### 6. `py.multiprocessing-and-pickling` — multiprocessing: start methods (fork/spawn/forkserver), pickling and shared state
- **Why:** follow-up to "use processes for CPU-bound"; candidates get burned by `if __name__ == "__main__"`, unpicklable lambdas and fork+threads deadlocks. **[judgment → confirmed: Tier 2]**
- **Probes:** start method defaults (macOS spawn since 3.8; **POSIX default changed from fork to forkserver in 3.14** [my knowledge; verify]); copy-on-write and refcount defeating CoW; `Queue`/`Pipe`/`shared_memory`; pool chunksize.
- **Misconceptions:** "child processes share globals"; "fork is always safe".
- **Animation:** parent memory pages forked (CoW), then refcount writes dirtying pages. Spawn re-imports the main module. A pickled task crossing the pipe. **Worthy (8–10 min).**
- **Prereqs:** `py.threads-vs-processes-vs-asyncio`, `py.python-memory-model-refcount-gc`.

#### 7. `py.thread-safety-and-race-conditions` — PROMOTED to Tier 1 #24

#### 8. `py.import-system-and-modules` — The import system: `sys.modules`, module caching, circular imports, `__name__ == "__main__"`
- **Why:** circular imports and "why does my module run twice" are real-world burns; `__main__` idiom appears in ~4/12. **[src + judgment → confirmed]**
- **Probes:** import executes module once and caches; partial module objects in circular imports; `from x import y` binding a snapshot; packages and `__init__.py`; relative imports; `importlib.reload` caveats.
- **Misconceptions:** "import copies code"; "`from m import x` sees later rebinding of `m.x`".
- **Animation:** `sys.modules` dict filling while modules execute. A circular import catching a half-initialized module. **Worthy (8 min).**
- **Prereqs:** T1 #1.

#### 9. `py.bytecode-and-the-eval-loop` — How CPython runs code: source → AST → bytecode → eval loop (+ 3.11 specialization, 3.13 JIT)
- **Why:** "is Python interpreted or compiled?" appears in ~5/12 lists. Deeper versions explain the speed-ups. **[src: PEP 659, 744]**
- **Probes:** `dis` output for a simple function; `.pyc` and `__pycache__`; frames and the value stack; adaptive specialization (e.g., `BINARY_OP` → `BINARY_OP_ADD_INT`) and deopt; the JIT being experimental and off by default in 3.13/3.14.
- **Misconceptions:** "Python is purely interpreted line-by-line"; "the JIT makes 3.13 dramatically faster".
- **Animation:** a stack machine executing `a + b * c` instruction by instruction. An instruction rewriting itself after warming up, then deoptimizing on a type change. **Very worthy, and it underpins #7.**
- **Prereqs:** T1 #1.

#### 10. `py.iterator-tools-itertools-functools` — Idiomatic iteration: `enumerate`, `zip`, `itertools`, `functools` (`lru_cache`, `partial`, `reduce`)
- **Why:** "idiomatic style" is a signal dimension in the Four-Leaf rubric; `lru_cache` is a frequent ask. **[src thin + judgment → confirmed: Tier 2, text + questions]**
- **Probes:** `lru_cache` requires hashable args and leaks via instance methods (`self` held); `zip(strict=True)` (3.10); `groupby` needs sorted input; `itertools.batched` (3.12).
- **Misconceptions:** "groupby groups globally".
- **Animation:** limited. **Better as text + questions.** An `lru_cache` hit/miss + LRU eviction could be a short animation. **[judgment → confirmed]**
- **Prereqs:** `py.generators-and-iteration-protocol`.

#### 11. `py.string-internals-and-unicode` — Strings: immutability, PEP 393 storage, encode/decode, bytes vs str
- **Why:** `str` vs `bytes` and encoding errors are classic production bugs. `''.join` vs `+=` performance is commonly asked. **[judgment → confirmed: Tier 2, Short]**
- **Probes:** UTF-8 vs code points; `len("é")` with combining chars; why `''.join` is O(n); f-string features; 3.14 t-strings (PEP 750).
- **Misconceptions:** "a str is bytes"; "`s += x` in a loop is always quadratic" (CPython has an in-place refcount-1 optimization, but don't rely on it).
- **Animation:** PEP 393 width selection (Latin-1/UCS-2/UCS-4 per string) and the encode pipeline. **Medium. Maybe short.**
- **Prereqs:** T1 #2.

#### 12. `py.list-internals-and-complexity` — PROMOTED to Tier 1 #25

#### 13. `py.equality-ordering-and-total-ordering` — Rich comparisons, `NotImplemented`, sorting stability and `key=`
- **Why:** sort questions in coding rounds (`key=`, stability/Timsort) are frequent. **[judgment → confirmed: Tier 2, question-only]**
- **Probes:** `sorted` is stable (multi-key sorts); `key` vs `cmp_to_key`; `functools.total_ordering`; comparing mixed types raises TypeError in Py3.
- **Animation:** a Timsort run-merge visualization belongs in DSA. Here **short text/questions only.** **[judgment → confirmed]**
- **Prereqs:** T1 #13.

#### 14. `py.async-generators-and-async-iteration` — DEMOTED to Tier 3 #11 (specialised; fold a chapter into the asyncio lessons)

#### 15. `py.asyncio-cancellation-and-timeouts` — Cancellation, timeouts and structured concurrency (TaskGroup)
- **Why:** docs warn that swallowing `CancelledError` breaks TaskGroup/timeout. It is a real production burn and senior-level probe. **[src: asyncio docs]**
- **Probes:** how `task.cancel()` injects CancelledError at the next await; `shield`; `asyncio.timeout` vs `wait_for`; `gather(return_exceptions=True)` semantics vs TaskGroup's ExceptionGroup.
- **Animation:** a task tree where one child fails, siblings get cancelled, and the error surfaces as an ExceptionGroup. **Very worthy, medium.**
- **Prereqs:** `py.asyncio-event-loop`, `py.exceptions-and-exception-groups`.

#### 16. `py.weakref-and-object-lifetime` — Object lifetime: `__del__`, weakrefs, finalizers, resource cleanup
- **Why:** a memory follow-up ("how do you avoid a cache that leaks?"). **[judgment → confirmed]**
- **Probes:** `WeakValueDictionary` caches; `weakref.finalize` vs `__del__`; why `__del__` timing is not guaranteed (PyPy, cycles); context managers for determinism.
- **Animation:** a refcount dropping to 0 vs a weak arrow that doesn't count. **Could be a chapter of the existing memory lesson.** Separate ID only if the memory lesson is already long. **[judgment → confirmed]**
- **Prereqs:** `py.python-memory-model-refcount-gc`.

#### 17. `py.profiling-and-performance` — Making Python fast: profiling, vectorization, C extensions, and what actually helps
- **Why:** "performance tradeoffs" is a senior focus (Udacity); "how would you speed this up?" is an open-ended favorite. **[src + judgment → confirmed: Tier 2]**
- **Probes:** `cProfile`/`py-spy`/`tracemalloc`; algorithmic fix first; local-variable lookups; NumPy vectorization (releases GIL, C loops); Cython/Rust (PyO3); `sys.setrecursionlimit` and no TCO.
- **Misconceptions:** "micro-optimizations matter more than algorithms".
- **Animation:** a flame-graph build-up. Moderately worthy; maybe 6 min. **[judgment → confirmed]**
- **Prereqs:** T2 #9.

#### 18. `py.packaging-venvs-and-dependency-management` — Environments and packaging: venv, pip, `pyproject.toml`, lockfiles, uv
- **Why:** practitioner-relevant (packaging mentioned in senior lists). Interviews ask "how do you manage dependencies/reproducible builds?". **[src thin → confirmed: Tier 2, question-only]**
- **Probes:** what a venv actually is (`sys.prefix`, site-packages); wheels vs sdists; pinning vs ranges; `pyproject.toml` (PEP 517/518/621); uv/poetry lockfiles.
- **Animation:** low motion value. **Short text + questions.**
- **Prereqs:** T2 #8.

#### 19. `py.truthiness-and-short-circuit` — Truthiness, `and`/`or` return values, chained comparisons, walrus
- **Why:** frequent quick-fire questions (`x or default` with `0`; `1 < x < 3`; `:=`). **[judgment → confirmed: Tier 2, question-only]**
- **Probes:** `and`/`or` return operands not bools; `a == b == c` chaining; `False == False in [False]` (wtfpython-style).
- **Animation:** low. **Questions only.**
- **Prereqs:** T1 #13.

#### 20. `py.free-threading-and-subinterpreters` — Beyond the GIL: free-threaded CPython (3.13/3.14) and subinterpreters
- **Why:** it is current and becoming standard; coddy notes mentioning it "signals current knowledge". **[src]**
- **Probes:** how free-threading works (biased reference counting, per-object locks, mimalloc, QSBR, limited immortalization as of 3.14 [Unverified: exact set of immortalized objects, check the 3.14 free-threading howto]); single-thread overhead (~1% aarch64 macOS to ~8% x86-64 Linux per 3.14 docs; **Verified** to my recollection, but treat the numbers as Unverified and re-read the howto before showing them); C extensions must opt in (`Py_mod_gil`), and importing a non-supporting one re-enables the GIL; subinterpreters with a per-interpreter GIL (PEP 684, 3.12; Python API PEP 734, 3.14).
- **Misconceptions:** "3.13 removed the GIL"; "free-threaded = default"; "no GIL = no need for locks".
- **Animation:** biased refcount (owner thread fast path, shared-counter slow path), threads running on N cores. **Worthy.** It could alternatively be a final chapter of `py.gil`. **Recommendation:** keep it separate, because `py.gil` is already long and this area will keep evolving (version-stamp it).
- **Prereqs:** `py.gil`, `py.python-memory-model-refcount-gc`.

#### 21. `py.comprehensions-and-generator-expressions` — Comprehensions vs generator expressions (memory, laziness, scope) [demoted from Tier 1 #12]
- **Why:** "list comprehension vs generator" is asked separately from generators in ~6/12. **[src]**
- **Probes:** memory of `sum([...])` vs `sum(...)`; iterating a genexp twice; nested comprehension order; 3.12 inlining (PEP 709).
- **Misconceptions:** "comprehensions are always faster than loops" (usually modestly); "a genexp is reusable".
- **Animation:** a list being fully materialized vs a pull-based pipeline where one item flows at a time. **Partly overlaps #11.** Recommend **short text + questions**, or a single chapter inside #11. **[judgment → revised: demoted to Tier 2; a chapter of the generators lesson plus questions, not its own animation]**
- **Prereqs:** `py.generators-and-iteration-protocol`.

### Tier 3 — Niche / optional (10 after review: #10 moved to Skip, #11 async generators added)

1. **`py.metaclasses`** — Metaclasses and `__init_subclass__`. Asked mostly to filter seniors. Tim Peters: "if you wonder whether you need them, you don't." Teach `type` as the default metaclass, `__prepare__`, and how `__init_subclass__` (3.6) covers ~99% of uses (plugin registries). Animation: class-statement execution pipeline. Prereqs: T2 #1, T1 #15.
2. **`py.pattern-matching`** — Structural pattern matching (`match`/`case`, 3.10). It is rarely interviewed but has traps (a capture pattern `case x:` binds instead of comparing; dotted names compare). **Text + questions.**
3. **`py.monkeypatching-and-mocking`** — `unittest.mock.patch` "patch where it's looked up, not where it's defined". Useful for testing rounds. **Text + questions.** Prereqs: T2 #8.
4. **`py.c-extensions-and-ffi`** — C API, ctypes/cffi, PyO3. The GIL release in extensions; refcount ownership (new vs borrowed refs). Mainly for infra roles.
5. **`py.integer-and-float-internals`** — Arbitrary-precision ints (30-bit digits), `0.1 + 0.2`, `Decimal`/`Fraction`, `math.isclose`. The float question is common but generic (not Python-specific) → **question only**.
6. **`py.signals-and-subprocess`** — `subprocess.run`, pipes deadlock (`communicate`), signals only in main thread. Ops/backend niche.
7. **`py.logging-design`** — logger hierarchy, handlers, why not `print`; lazy `%` formatting. **Text only.**
8. **`py.pickle-and-serialization-security`** — pickle executes code (`__reduce__`), never unpickle untrusted data; json vs pickle vs msgpack. **Question + short text.**
9. **`py.recursion-limits-and-frames`** — no TCO, `RecursionError`, frame objects, 3.11 cheaper frames / 3.12 C-stack changes. **Question only**, or fold into T2 #9.
10. ~~`py.descriptors-advanced-orms`~~ — **Moved to Skip** (ORM internals are niche for this audience; `py.attribute-lookup-and-descriptors` covers `__set_name__` briefly).
11. **`py.async-generators-and-async-iteration`** — `async for`/`async with`, async generators (`aclosing`), `asyncio.Queue(maxsize)` backpressure. Demoted from Tier 2: specialised for this audience. Prereqs: `py.asyncio-event-loop`.

---

## 3. Fluff / skip list

| Topic | Why skip / downgrade |
|---|---|
| "What is Python / features of Python / interpreted vs compiled" definitional Qs | Pure trivia with no mechanism. Covered in one line inside `py.bytecode-and-the-eval-loop`. |
| PEP 8 rules, indentation, docstrings | Linters enforce these. They are not interview signal and not animation-worthy. |
| Basic syntax/types (`list`/`tuple` literals, loops, `range`) | Prereq-level. Users of an interview app know this. |
| `lambda` as its own concept | It is just an anonymous function expression. Its only interesting part (late binding) has its own ID. |
| `*args/**kwargs` as a standalone lesson | Fold into `py.functions-are-objects`. |
| Python 2 vs 3 differences | Obsolete since 2020 EOL, beyond one-liners (`print`, `/`, unicode). |
| Exhaustive bytecode opcode tours / CPython source walk-throughs | Low interview frequency; keep `dis` at the level of the eval-loop lesson. |
| Memorizing `dir()`/`help()`/builtins lists | Lookup, not understanding. |
| "Monkey patching" as a definition question | Trivia unless tied to testing (T3 #3). |
| Deep metaclass tricks (`__prepare__` gymnastics, metaclass conflicts) | Rarely asked. `__init_subclass__` covers real needs (see T3). |
| `wtfpython`-style curiosities (`a = 256` identity edge cases beyond the cache, `-0.0` hashing, string interning of `"a!"`) | Fun but low signal, and practitioners call gotcha-trivia a negative signal. Keep at most 1–2 as questions. |
| Regex syntax deep dives | Not Python-specific. Generic skill. |
| Tkinter/GUI, Flask/Django basics | Framework-specific. Belongs in other domains if anywhere. |
| "Is Python slower than Java/C?" debates | Opinion. Performance belongs in `py.profiling-and-performance` as practice, not as a debate. |
| `pass`/`continue`/`break`, `global` keyword definitions in isolation | One-line answers. `global`/`nonlocal` live in the scope lesson. |
| Separate lessons for `map`/`filter`/`reduce` | Text-level. Fold into the itertools/functools entry. |
| ORM/pydantic descriptor internals, async generators as standalone lessons | Too niche for 2–8 yr roles (reviewed 2026-11-28). A chapter in the descriptor / asyncio lessons is enough. |
| Data-science libraries (pandas/NumPy APIs) in the *Python* domain | They are role-specific (data roles) and belong in `data-engineering`/`ml` domains. |

---

## 4. Interview question seeds (`py.q.<slug>`)

1. `py.q.default-list-shared-across-calls` — Why does `def f(x, acc=[])` accumulate values across calls, and what are two correct fixes?
2. `py.q.lambdas-in-loop-all-return-same` — `fs = [lambda: i for i in range(3)]; [f() for f in fs]` returns `[2, 2, 2]`. Explain why, and give fixes.
3. `py.q.tuple-plus-equals-list` — What happens on `t = ([1],); t[0] += [2]`? Why does it both raise and mutate?
4. `py.q.is-257-identity` — Why might `a is b` be `True` for `256` and `False` for `257`, and why might the result change between the REPL and a script?
5. `py.q.grid-row-aliasing` — `grid = [[0]*3]*3; grid[0][0] = 1` changes every row. Explain, and show the correct construction.
6. `py.q.unboundlocalerror-plus-equals` — Why does `x += 1` inside a function raise `UnboundLocalError` when `x` is a module global?
7. `py.q.dict-key-1-true-1-0` — What is `{1: 'a', True: 'b', 1.0: 'c'}` and why?
8. `py.q.eq-without-hash` — You defined `__eq__` on a class, and now instances can't go in a set. Why, and what must `__hash__` satisfy?
9. `py.q.property-vs-instance-attr` — Why can an instance attribute shadow a method but not a `@property`?
10. `py.q.diamond-super-init-order` — Given `class D(B, C)` with B and C inheriting A, each calling `super().__init__()`: what is the call order, and why does `B`'s `super()` call `C`?
11. `py.q.threads-processes-async-choice` — You need to (a) fetch 10k URLs, (b) resize 10k images, (c) do both. Which concurrency model for each, and how does free-threaded 3.14 change your answer?
12. `py.q.counter-plus-equals-race` — Two threads each do `counter += 1` a million times under the GIL. Is the final count guaranteed? Why or why not?
13. `py.q.time-sleep-in-coroutine` — An `async def` handler calls `time.sleep(2)`. What happens to the other requests, and how do you fix it?
14. `py.q.create-task-garbage-collected` — Why can a task created with `asyncio.create_task(...)` and not stored disappear, and how does `TaskGroup` help?
15. `py.q.contextmanager-swallows-exception` — Your `@contextmanager` logs exceptions in an `except` around `yield` but doesn't re-raise. What does the caller observe?
16. `py.q.gather-vs-taskgroup-failure` — One of five tasks raises. Compare what happens with `asyncio.gather` (default) vs `asyncio.TaskGroup`.
17. `py.q.memory-not-returned-to-os` — You deleted a huge list, but process RSS didn't drop. Explain (pymalloc arenas, fragmentation) and how you'd confirm it with `tracemalloc`.

---

## 5. Sources

Note: WebFetch was blocked (DNS) for all external hosts in this session, so the URLs below were consulted via search-result content/snippets only.

- https://dev.to/alanwest/why-senior-python-interviews-test-the-wrong-things-and-how-to-actually-prepare-26hl — Reddit-thread-inspired critique: trivia (define GIL) is weak signal; ask "async vs threads vs processes and why".
- https://dev.to/longnguyeenx/cracking-the-senior-python-interview-internals-memory-management-3kd2 — senior internals: attribute lookup, `__getattr__` vs `__getattribute__`, memory.
- https://coddy.tech/interview-questions/python/advanced — advanced Q list; notes free-threading experimental 3.13 / supported 3.14 as a "current knowledge" signal.
- https://luminousmen.com/post/8 — senior interviewer's question list incl. "descriptors vs decorators" (snippet only).
- https://www.educative.io/blog/python-system-design-interview-questions — GIL as design constraint; CPU-bound → processes.
- https://www.secondtalent.com/interview-guide/python/ — 2026 claim: GIL, event loop, ORM dominate senior backend interviews.
- https://www.glassdoor.com/Interview/How-does-the-event-loop-work-in-python-QTN_6914813.htm — a real reported interview question on the event loop.
- https://static.glassdoor.com.ar/Interview/senior-python-developer-interview-questions-SRCH_KO0,23_IP22.htm — candidate-reported senior Qs (GIL, threading, asyncio).
- https://static.glassdoor.de/Interview/python-software-engineer-interview-questions-SRCH_KO0,24_IP37.htm — reports: list/tuple/set/dict choice, pass-by-reference, GIL workaround, re-implementing stdlib methods.
- https://dev.to/bloodgain/comment/14lnc — practitioner comment: definition trivia is low-value except to check resume claims.
- https://dev.to/fourleaf/python-interview-questions-what-each-one-actually-predicts-on-the-job-2026-27nc — rates questions by job relevance; "trivia tax" flag.
- https://www.udacity.com/blog/top-python-interview-questions-for-your-next-job-opportunity/ — senior shift to OOP depth, async, performance trade-offs; role-specific focus.
- https://www.toptal.com/developers/python/interview-questions — classic question list (lambda limits, etc.).
- https://roadmap.sh/questions/python — top-20 Python Q list (copying, generators).
- https://codesignal.com/blog/interview-prep/key-python-interview-questions-and-answers-from-basic-to-senior-level/ — tiered question guide (basic algorithms → senior domain knowledge).
- https://datacamp.com/blog/top-python-interview-questions-and-answers — general Q list (copy, generators, comprehensions).
- https://resources.workable.com/senior-python-developer-interview-questions — hiring-side senior Q list.
- https://anywhere.epam.com/en/blog/senior-python-developer-interview-questions — senior Q list.
- https://www.techinterview.org/post/3233474450/python-interview-questions-2025-generators-decorators-async-await-type-hints-dataclasses-concurrency-gil-memory-management/ — 2025 topic list (generators, decorators, async, type hints, dataclasses, GIL, memory).
- https://dev.to/jackm_345442a09fb53b/shallow-copy-vs-deep-copy-in-python-an-interview-oriented-explanation-1k8g — copy as top interview topic; slicing is shallow.
- https://blog.finxter.com/python-small-integer-caching-versus-is/ — small-int cache -5..256; `is` vs `==`.
- https://www.python.org/pipermail/tutor/2015-December/107390.html — core-dev view: int caching is an implementation detail.
- https://codeql.github.com/codeql-query-help/python/py-loop-variable-capture/ — loop-variable capture lint; fixes (default arg, partial).
- https://www.freecodecamp.org/news/how-passing-by-object-reference-works-in-python/ — call-by-object-reference.
- https://www.uvm.edu/~cbcafier/cs1210/book/10_sequences/passing_mutables.html — "always pass by assignment"; refutes value/reference split.
- https://www.python.org/pipermail/python-dev/2012-December/123032.html — Hettinger's compact dict proposal.
- https://www.freecodecamp.org/news/exploring-python-internals-the-dictionary-a32c14e73efa/ — dict internals walkthrough.
- https://docs.python.org/3/howto/mro.html — C3 linearization algorithm, MRO conflict errors.
- https://docs.python.org/3.8/howto/descriptor.html — descriptor HowTo: data vs non-data, functions as non-data descriptors.
- https://docs.python.org/3/library/contextlib.html — `__exit__` suppression, `@contextmanager` re-raise rule, ExitStack, suppress.
- https://docs.python.org/3/library/asyncio-task.html — TaskGroup cancels siblings on failure; swallowing CancelledError breaks structured concurrency; keep task references.
- https://peps.python.org/pep-0779/ — criteria for supported free-threaded status (3.14).
- https://python.org/downloads/release/python-3140 — 3.14 release lists PEP 779 (free-threading supported).
- https://docs.python.org/3.14/howto/free-threading-python.html — biased refcounting, mimalloc, limited immortalization in 3.14, 1–8% overhead.
- https://www.theregister.com/2025/10/08/python_314_released_with_cautious/ — 3.14 free-threading still opt-in.
- https://peps.python.org/659 — specializing adaptive interpreter (3.11).
- https://peps.python.org/744 — copy-and-patch JIT (3.13), built but disabled by default.
- https://peps.python.org/0836 — proposed path to a supported JIT (targets ≥3.17 beta).
- https://realpython.com/python-metaclasses/ — Tim Peters "99% of users" quote; custom metaclasses rarely needed.
- https://dev.to/tildalice/initsubclass-plugin-registry-no-metaclass-needed-3o3 — `__init_subclass__` replaces most metaclass uses.
- https://mail.python.org/archives/list/python-ideas@python.org/thread/U6IFJNMPNJMOICMI3OSVRCRSZDMZ3V4M/ — slots benchmark (~512 B → ~200 B/instance).
- https://dev.to/tildalice/python-slots-for-memory-efficient-classes-interview-essential-1g3b — `__slots__` framed as interview essential.
- https://github.com/satwikkansal/wtfpython — canonical gotcha collection (hash(5)==hash(5.0), bool subclass of int).
- https://cdn.jsdelivr.net/gh/fluentpython/example-code-2e@master/README.md — Fluent Python 2e structure (data model, descriptors, class metaprogramming, concurrency).

**Facts from my own knowledge to verify** (reviewed 2026-11-28; verdicts below):
- 3.14 default start method `forkserver` on POSIX other than macOS: **Verified** (macOS and Windows stay `spawn`; `fork` is still available explicitly).
- 3.14 incremental GC: **Verified** that it shipped in 3.14 (two generations); **Corrected** the 3.13 description (3.13 final kept the three-generation GC; the incremental GC was reverted before 3.13.0). **Unverified:** whether any 3.14.x patch release has since changed it; check primary release notes.
- PEP 765 (`return`/`break`/`continue` leaving a `finally` block now emits a SyntaxWarning, 3.14): **Verified**.
- PEP 649/749 deferred annotation evaluation (3.14): **Verified**.
- PEP 750 template strings (3.14): **Verified**.
- PEP 734 `concurrent.interpreters` and `InterpreterPoolExecutor` (3.14): **Verified**.
- PEP 709 comprehension inlining (3.12): **Verified**.
- Managed-dict / smaller plain instances in 3.11+: **Verified** in direction; exact byte numbers (e.g. ~512 B to ~200 B) are **Unverified** and version-dependent, so measure with `sys.getsizeof`/`tracemalloc` before quoting.
- Also checked: PEP 703 free-threading experimental in 3.13, supported but opt-in in 3.14 via PEP 779, binary `python3.14t`: **Verified**. JIT (PEP 744) experimental and off by default in 3.13 and 3.14: **Verified**. PEP 836 and its target version: **Unverified**. PEP 659 (3.11), PEP 654 (3.11), PEP 683 immortal objects (3.12), PEP 684 per-interpreter GIL (3.12): **Verified**. Compact dict in 3.6 with ordering guaranteed in 3.7, 2/3 resize load factor, small-int cache -5..256, `sys.getswitchinterval()` 5 ms, pymalloc 512-byte threshold: **Verified**. Free-threaded single-thread overhead range: see Tier 2 #20 (numbers Unverified).
