The `multiprocessing` module runs your code in several **processes** instead of several threads. A process is a whole separate running program, with its **own memory**, its own copy of Python and its **own GIL**. So processes can run Python code truly at the same time, on different processor cores.

Why care: threads give no speed-up for heavy computing in pure Python, because of the GIL. Processes are the standard way around it. "Threads vs processes?" is a very common interview question.

```python
from multiprocessing import Process, Pool

count = 0

def bump():
    global count
    count += 1
    print('child sees', count)

def square(n):
    return n * n

if __name__ == '__main__':
    p = Process(target=bump)
    p.start()
    p.join()
    print('parent sees', count)

    with Pool(4) as pool:
        print(pool.map(square, [1, 2, 3, 4]))
# child sees 1
# parent sees 0
# [1, 4, 9, 16]
```

**How it works.** `Process(target=bump)` describes a new process; `start()` launches it, and `join()` waits for it to finish, just like a thread. Each process has its own GIL, so the operating system can put each one on a different core.

**Memory is not shared.** The child got its own copy of the program's data. It changed **its** `count` to 1; the parent's `count` is still 0. To get results back, data is sent between processes, and it is **copied** on the way.

**A pool does the plumbing.** `Pool(4)` starts four worker processes. `pool.map(square, [1, 2, 3, 4])` sends the numbers out, runs `square` in parallel and collects the results in order.

**The `if __name__ == '__main__':` line is required.** A new process may load your file again to start up. The guard stops it from launching processes of its own.

**The trade-offs.** Starting a process is slower and uses more memory than a thread, and copying big data back and forth costs time. Use processes for **CPU-heavy** work: work that keeps the processor (the CPU, central processing unit) busy computing, such as maths or image processing. For work that mostly waits on network or disk, threads or asyncio are lighter.

> "Each process has its own memory, interpreter and GIL, so `multiprocessing` runs CPU-heavy Python in parallel on several cores. Processes don't share variables, data is copied between them, and they cost more to start than threads."
