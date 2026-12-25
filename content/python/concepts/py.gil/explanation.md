The **GIL** (Global Interpreter Lock) is a lock inside Python. A thread must hold it to run Python code, so **only one thread runs Python code at a time**, even on a machine with many processor cores. A **thread** is a separate line of work inside one program.

The GIL decides when threads make your program faster and when they don't. That makes it a top interview question.

| Kind of work | Do threads help? | Why |
|---|---|---|
| Mostly **waiting**: network, disk, `sleep` | Yes | A waiting thread lets go of the GIL |
| Mostly **computing** in pure Python | No | Only one thread computes at a time |
| Number crunching in NumPy and similar | Often yes | These C libraries let go of the GIL |

**Why it exists.** Every object keeps a reference count, and Python frees the object when the count hits zero. Counts change constantly. Adding one is really three steps: read, add, write. If two threads did that at the same moment, one update could be lost. A wrong count can free an object that is still in use and crash the program. One big lock around Python is a simple, fast way to keep every count correct.

**What it does not do.** The GIL protects Python's own internals, not your data. `counter += 1` is also several steps, and Python can switch threads in the middle, so two threads can lose updates. Protect shared data with `threading.Lock`.

**Ways around it.** For CPU-heavy pure Python, use **processes**, for example `ProcessPoolExecutor`. Each process has its own Python and its own GIL. For heavy maths, use libraries like NumPy that let go of the GIL. There is also an optional build of Python without a GIL, but it is not the default yet.

> "The GIL lets only one thread run Python code at a time, mainly to keep reference counts safe. Waiting releases it, so threads help for I/O-bound work. For CPU-bound Python I use processes, and I still lock shared data."
