**Round robin** gives every ready job a turn on the CPU for a fixed slice of time, the **time quantum**, then moves on to the next job.

Why care: "How does round robin work, and what if the quantum is too large or too small?" is asked in almost every scheduling round.

The ready jobs wait in a first-in-first-out queue. The job at the front runs for at most one quantum. If it finishes, the next job runs. If its slice runs out first, a timer interrupt takes the CPU away. Taking the CPU from a running job like this is called **preemption**. The job goes to the back of the queue with the work it has left.

```python
from collections import deque

def round_robin(jobs, quantum):
    queue = deque(jobs.items())        # (name, time still needed)
    t, slices = 0, []
    while queue:
        name, left = queue.popleft()
        run = min(quantum, left)
        slices.append((name, t, t + run))
        t += run
        if left > run:
            queue.append((name, left - run))   # back of the line
    return slices

print(round_robin({"A": 8, "B": 2, "C": 1}, quantum=2))
# [('A', 0, 2), ('B', 2, 4), ('C', 4, 5), ('A', 5, 7), ('A', 7, 9), ('A', 9, 11)]
```

With a 2 ms quantum, the three jobs first get the CPU at 0, 2 and 4 ms. Run in arrival order without slices, they would first run at 0, 8 and 10 ms. No job can hog the CPU, so **response time** (arrival to first run) stays low.

The quantum is the whole trade-off:

- **Too large**: if the quantum is longer than the jobs, each finishes in its first slice. Round robin becomes first come, first served, and short jobs wait behind long ones again.
- **Too small**: every slice ends with a **context switch**, saving one job's state and loading the next. That switch is pure overhead. With an illustrative switch cost of 0.1 ms, a 0.1 ms quantum spends half the CPU switching.

A good quantum is long enough that most short interactive bursts finish in one slice, and short enough that waiting jobs get their turn quickly.

> Round robin gives each ready job one time quantum, then preempts it and sends it to the back of the queue. It gives good response time and fairness; too large a quantum becomes FCFS, too small wastes the CPU on context switches.
