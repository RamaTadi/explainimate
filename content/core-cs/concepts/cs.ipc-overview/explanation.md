**Inter-process communication** (IPC) is how separate processes pass data to each other. Each process has its own private memory, so one cannot simply read another's variables; they need a channel the operating system (OS) provides.

Why care: "What IPC mechanisms do you know?" and "Pipe vs message queue vs shared memory?" are standard questions, and the answer is a trade-off between simplicity and speed.

```python
from multiprocessing import Process, Queue

def worker(q):
    q.put("hello from the child")

if __name__ == "__main__":
    q = Queue()                      # a queue between two processes
    p = Process(target=worker, args=(q,))
    p.start()
    print(q.get())                   # hello from the child
    p.join()
```

The child puts a message in; the parent takes it out. The three classic channels:

- **Pipe.** A one-way stream of bytes. One process writes into one end, the other reads from the other end, in order. The kernel holds the bytes in between. The shell's `|` is a pipe: in `ls | grep py`, the output of `ls` flows into `grep`. There are no message boundaries, just bytes.
- **Message queue.** The kernel keeps a queue of whole, separate **messages**. Senders add messages; receivers take them out one at a time, in order. Several processes can use the same queue.
- **Shared memory.** The OS maps **one region of memory into both processes**, so a value written by one is instantly visible to the other. Nothing is copied through the kernel, so it is the **fastest**. The price is that the processes must coordinate, with a lock or a semaphore (a counter that controls access), or they hit race conditions just like threads.

Pipes and message queues copy every piece of data into the kernel and back out, which is simpler and safer but slower for large data.

Others worth naming: **sockets** (the same idea as a pipe, but they also work between machines over a network), plain **files**, and **signals** (tiny notifications that carry no data, such as "stop").

Rule of thumb: pipes for simple one-way streams, message queues for separate tasks or events, shared memory when large data must move fast, and sockets when the processes may live on different machines.

> Processes have separate memory, so they talk through the OS. A pipe is a one-way byte stream, a message queue holds whole messages in order, and shared memory maps one region into both: fastest, but they must synchronise. Sockets also cross machines.
