When code is slow, **measure before you change anything**. Python ships two tools for this: **cProfile** finds *where* the time goes, and **timeit** compares *how fast* two small versions are.

Why care: "how would you find out why this code is slow?" is a common interview question. The weak answer is a guess ("loops are slow"). The strong answer is a measurement.

**Step 1: profile the whole program.** A **profiler** runs your program and records how long each function takes and how often it is called. Run it from the terminal:

```
python -m cProfile -s cumulative report.py
```

It prints one row per function. The columns that matter:
- `ncalls`: how many times the function was called.
- `tottime`: time spent inside the function itself.
- `cumtime`: its own time **plus** the time of every function it calls.

`main` always has a large `cumtime`, because it calls everything. Look for the function with a large `tottime`: that is the **hotspot**, the place doing the actual work. In the lesson's example, `is_known` is called 20,000 times and uses almost all of the time, because it searches a list with `name in known`, which checks the items one by one.

**Step 2: compare fixes with timeit.** `timeit` runs a small piece of code many times and reports the total time, so one-off noise (other programs, a slow first run) averages out:

```python
import timeit

names = [f"user{i}" for i in range(10_000)]
as_list = names
as_set = set(names)

print(timeit.timeit(lambda: "user9999" in as_list, number=1000))
print(timeit.timeit(lambda: "user9999" in as_set, number=1000))
# the set version is over a thousand times faster on a typical laptop
```

(`lambda: ...` is a tiny unnamed function that `timeit` can call repeatedly.) Timing a single run with `time.time()` is less trustworthy: one reading includes whatever else the computer was doing.

**Step 3: fix only the hotspot and measure again.** Change the list to a set (a collection built for fast lookups), re-run the profiler, and check the program still gives the same answer. Speeding up code that was not slow wastes effort and adds risk.

> "I measure first: cProfile shows which function has the most time, especially its own `tottime`. I fix only that hotspot, compare versions with timeit, which repeats the code to remove noise, then re-profile and confirm the output is unchanged."
