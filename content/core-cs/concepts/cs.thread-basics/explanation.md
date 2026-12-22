A **thread** is one path of execution inside a process: a series of instructions being run, with its own marker of which instruction comes next.

Why care: "What is a thread, and what do threads share?" is asked in almost every operating-systems round. The answer also explains most concurrency bugs.

Every process starts with one thread, the **main thread**. It runs your code line by line. A process can start more threads, and they all run at the same time inside the same process.

```python
from threading import Thread
results = []                      # one list, shared by every thread

def work(name):
    total = 0                     # local: each thread gets its own
    for i in range(3):
        total += i
    results.append((name, total))

t1 = Thread(target=work, args=["A"])
t2 = Thread(target=work, args=["B"])
t1.start(); t2.start()
t1.join(); t2.join()              # wait for both to finish
print(results)    # [('A', 3), ('B', 3)]  (order can vary)
```

Both threads run `work` at once, yet their `total`s never clash, and both append to the same `results` list. That is the core rule:

- **Shared** by all threads of a process: the code, the **heap** (the memory area where objects such as lists live, globals included) and open files.
- **Private** to each thread: its own **stack** (a scratch area for its function calls and their local variables), its own next-instruction marker (the program counter) and its own CPU register values.

Why use threads? To do several things at once in one program: keep a window responsive while a file downloads, or serve many web requests together. Threads are cheaper to create than processes because they share memory, and they can pass data just by using the same objects.

The price is the same sharing. If two threads change one object at the same moment, updates can be lost. That problem, the race condition, is the next lesson.

> A thread is a path of execution inside a process. Threads share the process's code, heap and open files, but each has its own stack, program counter and registers, so they can work at once on shared data.
