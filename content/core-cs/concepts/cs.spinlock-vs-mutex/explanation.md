When a lock is taken, a waiting thread has two choices. It can **spin**: loop asking "is it free yet?" over and over. Or it can **sleep**: ask the operating system (OS) to park it and wake it when the lock is released. A **spinlock** spins; a regular **mutex** sleeps.

Why care: "Spinlock vs mutex?" is a common follow-up to "what is a mutex?", and the answer is a trade-off you must be able to state.

A spinlock's wait is a loop like this (pseudocode):

```
while lock.is_taken():
    pass            # keep checking, using the CPU the whole time
take(lock)
```

**Spinning** keeps the waiting thread running on its CPU core, doing no useful work. Its advantage: the moment the holder releases the lock, the spinner sees it and goes. No OS involvement, no delay.

**Sleeping** frees the core: the OS runs another thread there while the waiter sleeps. The cost is two **context switches**, the OS saving one thread's state and loading another's: one to put the waiter to sleep, one to wake it later. So the waiter starts a little after the release.

Which is better depends on how long the lock is held:

- **Short hold** (shorter than a sleep plus a wake-up): spinning wins. The spinner wastes a tiny bit of CPU but gets the lock sooner, and the switches would have cost more than the wait. This is why OS kernels use spinlocks around very short critical sections.
- **Long hold**: sleeping wins. A spinner would burn a whole core for the entire wait, while a sleeper lets other threads use it.

Spinning only makes sense when the holder is running on *another* core at the same moment. On a single core, a spinner keeps the CPU from the holder, so the lock cannot be released until the OS switches threads anyway.

In practice many mutexes are hybrids: they spin for a short moment, and if the lock is still taken, they go to sleep.

> A spinlock busy-waits, burning CPU but grabbing the lock the instant it is free; a mutex sleeps, freeing the CPU but paying for a sleep and wake-up. Spin for very short holds on multi-core machines, sleep for long ones.
