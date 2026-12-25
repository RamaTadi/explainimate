The difference is **who knows the thread exists**. A **kernel-level thread** is created and scheduled by the operating system's kernel. A **user-level thread** is created and switched by a library inside your process; the kernel never sees it.

Why care: interviewers ask "user vs kernel threads?" to check that you know why one blocked thread can freeze a whole program, and why some threads cannot use more than one CPU core.

The kernel can only put a thread on a CPU core if it knows about that thread. So the question becomes: how do user threads map onto kernel threads?

- **Many-to-one.** A library runs many user threads on top of **one** kernel thread. The library switches between them itself, without asking the kernel, so switching is very cheap.
- **One-to-one.** Every thread is its own kernel thread. Python's `threading.Thread` works this way on mainstream systems.

Now let one thread call `read()` on a slow disk. That is a **blocking system call**: the kernel puts the calling kernel thread to sleep until the data arrives.

- In many-to-one, the kernel puts the **only** kernel thread to sleep. Every user thread on it stops, even ones with work to do. The kernel cannot run two of them on two cores either, because it sees only one thread.
- In one-to-one, only that thread's kernel thread sleeps. The others keep running, on different cores at the same time.

The price of one-to-one: creating and switching threads means a trip into the kernel, which costs more than a library switch, so you cannot cheaply have millions of them.

**Many-to-many** mixes the two: many user threads are spread over a smaller pool of kernel threads, and the runtime moves the others off a thread that blocks. Go's goroutines work like this.

| | many-to-one | one-to-one |
|---|---|---|
| switch cost | cheap | higher |
| one blocks | all stop | others run |
| several cores | no | yes |

> Kernel threads are scheduled by the OS; user threads are managed by a library the kernel cannot see. Many user threads on one kernel thread switch cheaply, but one blocking call stops them all and they share one core. One-to-one avoids both at a higher cost.
