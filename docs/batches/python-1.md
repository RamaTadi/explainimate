# Batch: python-1 (2026-11)

Tracker for multi-session batch authoring. **The status column is the source of truth** — a concept is
`done` only once its folder is committed and pushed on the working branch.

## Batch lines (`domain | id | Title | brief`)

```
python | py.descriptors            | Descriptors and attribute lookup         | data vs non-data descriptors, full attribute lookup order (type(obj).__mro__ data descriptor → instance __dict__ → non-data descriptor/class attr → __getattr__), property/classmethod/staticmethod/functions-as-methods are descriptors, __set_name__ (CPython 3.12)
python | py.mro-c3                 | Method resolution order (C3) and super() | C3 linearization step by step on a diamond, merge rule, inconsistent-hierarchy TypeError, super() follows the MRO of type(self) not the parent, cooperative **kwargs pattern (CPython 3.12)
python | py.slots                  | __slots__                                | per-instance __dict__ vs slot descriptors in the object layout, memory savings (measure with sys.getsizeof/tracemalloc), inheritance caveats (parent without slots re-adds __dict__), __weakref__ slot, dataclass(slots=True) (CPython 3.12)
python | py.dict-internals         | How dict works internally                | compact dict: indices array + dense entries array, hashing, open addressing with perturbed probing, dummy/deleted slots, resize at 2/3 load, insertion order guarantee (3.7+), key-sharing dicts, why keys must be hashable & __eq__/__hash__ contract (CPython 3.12)
python | py.list-internals         | How list works internally                | PyListObject: array of PyObject* pointers, over-allocation growth pattern and amortized O(1) append, O(n) insert(0)/pop(0) vs deque, list of refs not values ([[0]*3]*3 trap), sort is Timsort/Powersort-style stable (CPython 3.12)
python | py.asyncio-event-loop     | asyncio: coroutines and the event loop    | coroutine objects vs tasks, await yields to the loop, ready queue + selector, one thread / cooperative, blocking call freezes the loop, gather/TaskGroup, run_in_executor/to_thread (Python 3.12)
python | py.context-managers       | Context managers and the with statement   | __enter__/__exit__ protocol, exactly what `with` desugars to, exception args and suppression via truthy return, contextlib.contextmanager generator mechanics, ExitStack, async with (Python 3.12)
python | py.metaclasses            | Metaclasses and class creation            | classes are instances of type, the class statement step by step (__prepare__ → body exec → metaclass(name, bases, ns) → __init_subclass__/__set_name__), __new__ vs __init__ at the metaclass level, when to use __init_subclass__/decorators instead (CPython 3.12)
python | py.legb-scope             | Scopes: LEGB, global and nonlocal         | name resolution order, compile-time decision that a name is local → UnboundLocalError, global/nonlocal, class bodies don't create enclosing scope for methods, comprehension scope (PEP 709 inlining in 3.12 keeps semantics) (CPython 3.12)
python | py.interning-and-caching  | Small-int cache and string interning      | -5..256 cached ints, `is` surprises, compile-time constant folding/merging, identifier-like string interning, sys.intern, why never use `is` for value comparison; mark implementation details clearly (CPython 3.12)
```

## Status

| id | status | notes |
|---|---|---|
| py.descriptors | done | 7 ch, ~9 min; needs visual QA (ch3, ch6, ch7 dense) |
| py.mro-c3 | done | 8 ch, ~11 min; Py2.2 MRO history + typeobject.c names from memory |
| py.slots | done | 8 ch, ~10 min; 3.12 pre-header offsets inferred; dark-theme screenshots checked, light+phone not |
| py.dict-internals | done | 8 ch, ~12 min; shared-keys limit + 3.11+ inline values from memory; QA ch3, ch5, ch8 |
| py.list-internals | done | 8 ch, ~10 min; ch7 merge diagram illustrative; bpo numbers from memory |
| py.asyncio-event-loop | pending | agent hit usage limit mid-draft; partial draft uncommitted in this container's worktree only — re-author if absent |
| py.context-managers | pending | agent hit usage limit mid-draft; partial draft uncommitted in this container's worktree only — re-author if absent |
| py.metaclasses | pending | agent hit usage limit mid-draft; partial draft uncommitted in this container's worktree only — re-author if absent |
| py.legb-scope | pending | agent hit usage limit mid-draft; partial draft uncommitted in this container's worktree only — re-author if absent |
| py.interning-and-caching | pending | agent hit usage limit mid-draft; partial draft uncommitted in this container's worktree only — re-author if absent |

Status values: `pending` → `in-progress` (an agent is working on it; uncommitted work is lost if the
session ends, so treat `in-progress` as `pending` when resuming) → `done` (committed + pushed) →
`reviewed` (accuracy review pass committed).

## Resuming in a new session

Paste: *"Resume the batch in `docs/batches/python-1.md`."* The orchestrator then:

1. `npm ci`; read `CLAUDE.md`, this file, `docs/BATCH_PROMPT.md`.
2. If a concept folder for an `in-progress`/`pending` id exists on the branch but its status isn't `done`,
   run `npm run lint:content`; if it fails or is half-written, delete that folder (it was never
   registered in `content/ids.json`, so this is allowed) and re-author it.
3. For each non-`done` row, spawn one subagent **with `isolation: "worktree"`** (so parallel agents
   don't break each other's `lint:content`) using the per-concept prompt in `docs/BATCH_PROMPT.md` §2,
   plus: `ln -s <main repo>/node_modules node_modules` first; if the worktree has no `content/` (it can be created from the empty initial commit), `git reset --hard <working-branch HEAD>` first; only touch the concept folder; do NOT run
   `content:build` (the orchestrator registers IDs); commit in the worktree; report the worktree path.
4. As each agent finishes: copy its folder into the main tree
   (`git checkout <agent-branch> -- content/python/concepts/<id>` or `cp -r`), run
   `npm run content:build && npm run lint:content && npm run typecheck`, commit
   `Lesson: <id> (...)` together with `content/ids.json` and the status update here, and **push
   immediately** — one concept per commit so a session limit loses at most the in-flight concepts.
5. When all are `done`: accuracy-review pass, then visual QA (see `docs/BATCH_PROMPT.md`).
