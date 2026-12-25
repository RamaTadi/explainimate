A **race condition** is a bug where the result depends on the order in which threads happen to run. Run the program twice and you can get two different answers.

Why care: "Why does `counter++` break with two threads?" is one of the most common concurrency questions, and the answer is the reason locks exist.

Two threads add 1 to a shared counter a million times each:

```python
from threading import Thread

count = 0

def add_one(n):
    return n + 1

def work():
    global count
    for _ in range(1_000_000):
        count = add_one(count)   # read count, add 1, write it back

threads = [Thread(target=work) for _ in range(2)]
for t in threads: t.start()
for t in threads: t.join()
print(count)   # should be 2000000; one run printed 1337757
```

The line looks like one action, but it is **three**: read `count`, add 1 to a private copy, write the copy back. The operating system can pause a thread and switch to another between any two of them. Here is one unlucky order, starting at 5:

1. Thread 1 reads 5.
2. Thread 2 reads 5.
3. Thread 1 writes 6.
4. Thread 2 writes 6.

Two additions happened, but the counter only moved by one. That is a **lost update**. Over a million loops many are lost, and the total changes from run to run. `count += 1` has the same three steps hidden inside it, so it is not safe either.

The read-add-write is a **critical section**: code that touches shared data and must be run by only one thread at a time. The fix is **mutual exclusion**: while one thread is inside the critical section, the others wait. Then thread 2 reads 6 and writes 7. The usual tool for this is a lock, also called a mutex, covered next.

Races happen even on a single CPU core, because the switch can still land between the read and the write.

> A race condition is when the result depends on thread timing. `count += 1` is read, add, write; two threads can both read the old value and one update is lost. The fix is to run each critical section under mutual exclusion, typically with a lock.
