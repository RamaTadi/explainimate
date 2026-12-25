A **process** is a running program with its own private memory. A **thread** is one path of execution inside a process, and all threads of a process share that process's memory.

Why care: "Process vs thread?" is one of the most asked operating-systems questions, and the follow-ups ("which is faster to create?", "what if one crashes?") all come from that one difference.

Picture two cases side by side:

- **Two processes.** Each has its own memory. If process A sets `x = 5`, process B still sees its own `x = 1`. The operating system (OS) keeps them apart, so neither can read or break the other's memory.
- **Two threads in one process.** There is one memory. If thread T1 sets `x = 5`, thread T2 sees `5` at once.

Everything else follows from that:

- **Sharing data.** Threads share data just by using the same objects. Processes must ask the OS to pass data between them, through pipes, sockets or shared memory (inter-process communication, a later lesson).
- **Crashes.** A process that crashes is cleaned up by the OS and the other processes keep running. A thread that does something fatal, such as touching invalid memory, takes down its whole process, all threads included, because they live in the same memory. (A plain Python exception in a thread ends only that thread.)
- **Creation and switching cost.** A new process needs a whole new memory space set up. A new thread needs only its own stack (scratch space for its function calls) and registers. So threads are faster to create, and switching between threads of one process is cheaper than switching between processes.

Rule of thumb: use **processes** when you want isolation, so one failure cannot corrupt the rest (browsers often run each tab in its own process). Use **threads** when tasks need to share a lot of data cheaply, such as a server handling many requests over one shared cache, and protect the shared data with locks.

> A process is a running program with its own memory; threads run inside a process and share its memory. Threads are cheaper to create and share data directly, but a fatal crash in one kills the process. Processes are isolated and safer.
