The **Global Interpreter Lock** is a mutex in CPython (the default Python implementation). A thread must hold it to execute Python bytecode or manipulate Python objects, so **only one thread runs Python code at a time** per interpreter.

**Why it exists.** Every object carries a reference count (`ob_refcnt`) that is incremented and decremented constantly; when it reaches 0 the object is freed immediately. Unsynchronized read-modify-write updates from two threads could lose an increment and free an object that is still in use. One global lock protects refcounts and other interpreter state cheaply, at the cost of parallelism.

**How threads take turns.** A thread waiting for the GIL does a timed wait of the *switch interval* (`sys.getswitchinterval()`, default **5 ms**). If the holder hasn't released it by then, the waiter sets a drop request; the holder notices at the next safe point in the bytecode loop and hands the GIL over.

**What it means in practice**

| Workload | Threads help? | Why |
|---|---|---|
| I/O-bound (network, disk, `sleep`) | Yes | Blocking calls release the GIL |
| CPU-bound pure Python | No | Work is serialized; use processes |
| CPU work inside NumPy, `hashlib`, `zlib` | Often yes | C code releases the GIL |

**The GIL does not make your code thread-safe.** `counter += 1` is several bytecodes; a switch between load and store loses updates. Use `threading.Lock` or `queue.Queue`.

**Beyond the GIL:** `multiprocessing` / `ProcessPoolExecutor` (one GIL per process), per-interpreter GILs (PEP 684, 3.12; `concurrent.interpreters` in 3.14), and the **free-threaded build** (PEP 703): experimental in 3.13, officially supported in 3.14 as a separate build (`python3.14t`), using biased reference counting, immortal objects and per-object locks.

> Interview sentence: *"The GIL lets only one thread execute Python bytecode at a time, mainly to keep reference counting safe. I/O releases it, so threads help for I/O-bound work; for CPU-bound Python I use processes or C extensions that release the GIL — and I still lock shared state, because the GIL doesn't protect my invariants."*
