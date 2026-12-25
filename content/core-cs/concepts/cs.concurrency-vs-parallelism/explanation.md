**Concurrency** means several tasks are in progress during the same period of time. **Parallelism** means several tasks are running at the very same instant, on different CPU cores.

Why care: "Concurrency vs parallelism?" and "Can you have concurrency on a single core?" are standard questions, and mixing them up leads to wrong expectations, such as adding threads to CPU-heavy work on a single core and expecting it to get faster.

Take two tasks, A and B, each needing 4 units of work. A **CPU core** is one processing unit that runs one stream of instructions at a time.

```text
one core   (concurrent):  A B A B A B A B   both done at time 8
two cores  (parallel):    core 1: A A A A
                          core 2: B B B B   both done at time 4
```

On **one core**, the operating system switches between the tasks many times a second, so both make progress over the same period. From far away they seem to run "at once", but at any single instant only one is running. That is concurrency without parallelism. The total time does not shrink.

On **two cores**, A and B really run at the same instant. That is parallelism, and here it halves the time.

So:

- **Concurrency is about structure**: a program is organised as several tasks that can be in progress together, such as a server handling many requests with one thread each. It works on one core.
- **Parallelism is about execution**: actually running things simultaneously. It needs two or more cores.
- A concurrent program **can** run in parallel when cores are available, but it does not have to.

Why bother with concurrency on one core? Because tasks often **wait**, for a disk, a network or a user. While A waits for a download, the core runs B instead of sitting idle. That makes the program faster and more responsive even with a single core. Pure computing with no waiting gains nothing from concurrency on one core; it needs parallelism.

> Concurrency is dealing with many tasks at once: they are in progress over the same period, possibly by taking turns on one core. Parallelism is doing many tasks at once: they run at the same instant on different cores. Concurrency is about structure, parallelism about speed.
