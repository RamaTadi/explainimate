A **zombie** is a child process that has finished, but whose parent has not yet read how it finished. An **orphan** is a child that is still running after its parent has finished.

Why care: "Zombie vs orphan?" and "How do you get rid of zombies?" follow fork in interviews, and leaked zombies are a real server bug.

When a process exits, the kernel frees its memory and files at once, but it keeps one small entry in its **process table** (its list of processes): the PID and the **exit status**, a number saying whether it succeeded. That entry waits for the parent to collect it with `wait()`. Until then the dead child is a zombie.

```python
import os, time

pid = os.fork()
if pid == 0:
    os._exit(0)        # child finishes at once
time.sleep(30)         # parent is busy and never calls wait()
# meanwhile, in a terminal:  ps -o pid,stat,comm
#   21391 Z    python3        (Z = zombie)
```

Calling `os.waitpid(pid, 0)` in the parent collects the status, and the entry disappears. That is called **reaping** the child.

A few zombies are harmless: they use no CPU and no memory beyond that table entry. But a parent that forks forever and never waits fills the table, and the system eventually cannot start new processes.

**Getting rid of zombies:**

- Fix the parent so it calls `wait()` for every child, or reaps children whenever the OS notifies it that one finished.
- You cannot `kill` a zombie: it is already dead. Instead, end the parent. The zombie becomes an orphan, and the next point takes care of it.

**Orphans.** If the parent exits first, its still-running children are not killed. They are **adopted** by **init**, the first process the OS starts (PID 1), which exists to look after other processes. Init keeps calling `wait()`, so when an orphan later exits it is reaped at once. Orphans are normal, not a problem.

| | zombie | orphan |
|---|---|---|
| child running? | no, finished | yes |
| parent | alive, has not waited | gone |
| fix | parent calls wait() | adopted by init |

> A zombie is a finished child whose parent has not called wait(), so its process-table entry lingers; the fix is for the parent to wait. An orphan is a running child whose parent exited; init (PID 1) adopts and later reaps it.
