The kernel is the core of the operating system (OS) and runs in kernel mode, where code has full power over the machine. The design question is: **which OS services run inside it?** File systems, device drivers (code that talks to one device) and networking can live inside the kernel or outside it.

Why care: "Monolithic kernel vs microkernel?" is a common OS question, and it is really a question about a trade-off between speed and safety.

**Monolithic kernel.** Everything runs inside the kernel, in kernel mode, as one large program: scheduling, memory management, file systems, drivers, networking. Linux works this way.

- When a program reads a file, it enters the kernel once. The file system then calls the disk driver with an ordinary function call. That is **fast**.
- But every piece has full power. A bug in one driver can overwrite kernel memory and **crash the whole machine**.

**Microkernel.** The kernel keeps only the bare minimum: scheduling, basic memory management and **message passing** (delivering messages between processes). The file system, drivers and network stack run as separate user-mode processes, often called servers. QNX, used in cars and medical devices, works this way.

- A file read becomes several messages: the program sends a request through the kernel to the file server, which sends one through the kernel to the driver, and the answers come back the same way. Each hop is a switch into and out of kernel mode, so it is **slower**.
- But the pieces are isolated. If the driver crashes, only that process dies. The kernel can **restart it** while everything else keeps running. A small kernel is also easier to check for bugs.

| | monolithic | microkernel |
|---|---|---|
| services run in | kernel mode | user-mode processes |
| a request is | function calls | messages via the kernel |
| speed | faster | slower |
| a driver crash | can take down everything | restart one process |

Many popular systems, such as Windows and macOS, are **hybrids**: mostly monolithic for speed, with some services moved out.

> A monolithic kernel runs all OS services in kernel mode as one program: fast function calls, but one bad driver can crash everything. A microkernel keeps only scheduling, memory and messaging in the kernel and runs services as user processes: isolated and restartable, but slower.
