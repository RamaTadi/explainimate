A **thread** is a separate line of work inside one program. The `threading` module lets you start a function in a new thread, so it runs alongside the rest of your code. While one thread waits on the network or disk, the others keep going.

Why care: "How do you create a thread?" and "When do threads help in Python?" are standard questions.

```python
import threading
import time

def download(name):
    print("start", name)
    time.sleep(1)              # waiting on the network
    print("done", name)

threads = []
for name in ["a", "b", "c"]:
    t = threading.Thread(target=download, args=(name,))
    t.start()                  # download(name) begins in a new thread
    threads.append(t)

for t in threads:
    t.join()                   # wait until that thread has finished
print("all done")              # after about 1 second, not 3
```

**The three steps.**

1. **Create**: `threading.Thread(target=download, args=(name,))` describes the work: which function, with which arguments. Pass the function itself, without brackets. `args` is a tuple, so one argument needs the trailing comma: `(name,)`.
2. **Start**: `t.start()` begins running `download(name)` in a new thread and returns at once. The **main thread**, the one your program started in, carries straight on to the next loop round.
3. **Join**: `t.join()` makes the main thread wait until that thread is done. Without it, `"all done"` could print while downloads are still running.

**Why it is faster here.** All three threads start within a moment and soon reach `time.sleep(1)`, standing in for a network wait. A waiting thread lets go of the GIL, the lock that allows only one thread to run Python code at a time, so the waits **overlap**. Three one-second waits finish in about one second. The order of the `done` lines can change from run to run: threads run in whatever order the system picks.

**When threads do not help.** For CPU-bound work, such as a pure-Python loop doing maths, only one thread holds the GIL at a time, so threads take turns and finish no sooner. Use processes for that.

**Common mistakes.**
- `target=download("a")` calls the function immediately, in the main thread. Pass `download` and put arguments in `args`.
- Threads share the program's memory. Two threads changing the same variable can lose updates, which the next lesson fixes with a lock.

> "Create a `threading.Thread(target=f, args=(...))`, call `start()` to run it alongside the main thread, and `join()` to wait for it. Threads speed up I/O-bound work because waiting threads release the GIL; for CPU-bound Python, use processes."
