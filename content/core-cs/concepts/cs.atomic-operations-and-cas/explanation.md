An **atomic operation** happens as one indivisible step: no other thread can ever see it half done or slip in during it.

Why care: `count += 1` is not atomic. It is three steps (read, add, write), and two threads can both read the old value so one update is lost. Atomics fix this without a lock, and "how does compare-and-swap work?" is a common senior question.

CPUs provide a few atomic instructions. The most important is **compare-and-swap** (CAS). In pseudocode, the CPU does all of this as one step:

```python
def CAS(addr, expected, new):      # done by the hardware, atomically
    if memory[addr] == expected:
        memory[addr] = new
        return True
    return False                   # memory left unchanged
```

In words: "if the value is still what I last saw, replace it; otherwise tell me I lost". With it you can increment a shared counter without a lock:

```python
def increment():
    while True:
        old = count            # 1. read
        new = old + 1          # 2. compute privately
        if CAS(count, old, new):
            return             # 3. nobody changed it: done
        # someone changed it first: loop and retry
```

Two threads, count starts at 5:

1. T1 and T2 both read 5 and both compute 6.
2. T1's CAS runs first. Memory holds 5, as expected, so it becomes 6.
3. T2's CAS expects 5, but memory holds 6. The compare fails, **nothing is written**, and CAS returns `False`.
4. T2 loops: reads 6, computes 7, and its CAS succeeds. Result 7, nothing lost.

This read, compute, CAS, **retry loop** is the basic pattern for updating shared data without locks. The difference from a lock: a thread that loses a lock goes to sleep, while a thread that loses a CAS just tries again at once. That suits short updates. With many threads fighting over one value, retries pile up and can waste CPU.

Simpler atomics exist too, such as atomic add, often called fetch-and-add. You reach them through language libraries: Java's `AtomicInteger`, C++'s `std::atomic`, Go's `sync/atomic`. Python's standard library has no CAS, so in Python you protect shared counters with a lock.

> An atomic operation is indivisible. Compare-and-swap writes a new value only if memory still holds the expected old value and reports success; a thread whose CAS fails re-reads and retries, so shared data is updated without a lock.
