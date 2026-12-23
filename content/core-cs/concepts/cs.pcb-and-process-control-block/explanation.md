A **process control block** (PCB) is the record the operating system (OS) kernel keeps for each running process. Think of it as the process's **record card**: everything the kernel needs to manage it, pause it and later resume it.

Why care: "What does the OS store for each process?" is a common fresher question, and the PCB is what makes switching between processes possible.

What is on the card:

| field | what it holds |
|---|---|
| process ID (PID) | the process's unique number |
| state | ready, running, waiting… |
| program counter | the address of the next instruction to run |
| registers | the saved values of the CPU's registers |
| memory information | where the process's memory is |
| open files | files and connections it is using |
| scheduling information | priority, CPU time used so far |
| parent | which process started it |

**Registers** are the tiny storage slots inside the CPU (the chip that runs instructions) that hold the values a program is working on right now. The **program counter** is the register that says which instruction comes next.

You can see one field from Python:

```python
import os
print(os.getpid())   # e.g. 41287: this process's PID
```

The kernel keeps all PCBs in its own memory, in a list called the **process table**. Tools like `ps` or Task Manager read from it.

How the card is used. One CPU core runs one process at a time. When the kernel switches from process A to process B:

1. It copies the CPU's registers, including the program counter, **into A's PCB**, and marks A as ready.
2. It copies B's saved registers **from B's PCB** into the CPU, and marks B as running.

B continues at exactly the instruction where it stopped, as if it had never been paused. Later, A is resumed the same way from its own card. This save-and-load is called a **context switch**.

When a process ends, its PCB is removed once its exit status has been collected.

> A PCB is the kernel's record card for one process: PID, state, saved registers including the program counter, memory information, open files and scheduling data. On a switch, the kernel saves the running process's registers into its PCB and loads the next process's from its PCB.
