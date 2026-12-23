A **deadlock** is when two or more threads wait for each other in a circle, so none of them can ever continue.

Why care: a deadlocked program does not crash or print an error. It just hangs. "What is deadlock? Write code that deadlocks" is one of the most common concurrency interview questions.

Two threads move money between two accounts, each protected by its own lock (a mutex):

```python
from threading import Lock

lock_a = Lock()
lock_b = Lock()

def t1():              # move A → B
    with lock_a:
        with lock_b:
            transfer()

def t2():              # move B → A
    with lock_b:
        with lock_a:
            transfer()
```

Each function is fine on its own. Run them together and this can happen:

1. T1 takes `lock_a`.
2. The operating system switches threads, and T2 takes `lock_b`.
3. T1 asks for `lock_b`. T2 holds it, so T1 waits, still holding `lock_a`.
4. T2 asks for `lock_a`. T1 holds it, so T2 waits too.

Now T1 waits for T2 and T2 waits for T1. Neither can reach the end of its `with` block, so neither ever releases its lock. Draw who waits for whom and you get a **cycle**; a cycle of waiting is the signature of a deadlock.

Because it needs unlucky timing, the same code may run fine thousands of times and then freeze in production.

A deadlock needs **four conditions** at the same time:

- **Mutual exclusion:** a lock has only one owner at a time.
- **Hold and wait:** a thread keeps the locks it has while waiting for more.
- **No preemption:** nobody can take a lock away from its owner.
- **Circular wait:** the waiting forms a cycle.

Break any one and deadlock is impossible. The most practical cure breaks circular wait: **always take locks in the same global order**. If both threads take `lock_a` before `lock_b`, the thread that loses the race for `lock_a` holds nothing while it waits, so no cycle can form.

> A deadlock is a set of threads each holding a resource that another one in the set is waiting for, so none can continue. It needs mutual exclusion, hold and wait, no preemption and circular wait; acquiring locks in one fixed order prevents it.
