**FCFS** (first come, first served) runs jobs in the order they arrive. **SJF** (shortest job first) runs the shortest ready job next.

Why care: "Explain FCFS and the convoy effect" and "Why is SJF optimal but impractical?" are standard scheduling questions.

Both are **non-preemptive** here: once a job gets the CPU, it keeps it until it finishes. A job's **burst** is the CPU time it needs. Three jobs arrive together, in the order A, B, C (times are illustrative):

```python
def waits(bursts):
    t, out = 0, []
    for b in bursts:
        out.append(t)   # a job waits until every job before it is done
        t += b
    return out

fcfs = waits([8, 2, 1])           # arrival order: A, B, C
sjf = waits(sorted([8, 2, 1]))    # shortest first: C, B, A
print(fcfs, round(sum(fcfs) / 3, 2))   # [0, 8, 10] 6.0
print(sjf, round(sum(sjf) / 3, 2))     # [0, 1, 3] 1.33
```

**FCFS** is simple and skips nobody. But the two short jobs sit behind the 8 ms job. Many short jobs stuck behind one long job is the **convoy effect**, like cars behind a slow truck on a one-lane road.

**SJF** reorders the same work so the average wait falls from 6 ms to about 1.3 ms. Total work is unchanged; only who waits changes.

Why is shortest-first the best possible average? Suppose a long job runs just before a short one. Swap them: the short job now waits less by the long job's whole length, and the long job waits more by only the short job's length. The total wait drops. Keep swapping and you reach shortest-first.

Two catches make SJF hard to use as is:

- The OS does not know a burst before the job runs. It can only **estimate** from the job's past bursts, and a wrong guess loses the benefit.
- It is unfair. If short jobs keep arriving, a long job can be pushed back forever, which is called **starvation**.

A preemptive version, shortest remaining time first, also interrupts the running job when a shorter one arrives.

> FCFS runs jobs in arrival order; it is simple but suffers the convoy effect. SJF runs the shortest job next and minimises average waiting time, but needs burst lengths the OS can only estimate, and it can starve long jobs.
