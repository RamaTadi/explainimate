A **context switch** is the kernel pausing the process running on a CPU core and starting another one in its place, so that later the first can carry on exactly where it stopped.

Why care: it is how one core runs many programs "at once", and its cost explains why too many threads can make a program slower. "What is a context switch, and why is it costly?" is a classic question.

A running program's progress lives in the CPU's **registers**: small, very fast storage slots inside the CPU. They include the **program counter** (the address of the next instruction), the **stack pointer** (where its stack currently ends) and the values it is computing with. Together these are the process's **context**.

A switch happens when the running process's time slice runs out (a timer interrupt), or when it must wait, for example for a disk read. Then the kernel:

1. **Saves** process A's registers into A's **process control block** (PCB): the kernel's record for each process, holding its state, saved registers and memory details. A's state becomes ready (or waiting).
2. Picks the next process, B.
3. **Loads** B's saved registers from B's PCB into the CPU, and switches to B's memory.
4. Jumps to B's saved program counter. B continues as if it had never stopped.

Why it is costly:

- **Direct cost.** While saving, choosing and loading, the CPU runs no user code at all. That time is pure overhead.
- **Indirect cost.** The CPU keeps recently used data in **caches**, small fast memories close to it. After a switch they hold A's data, so B runs slowly at first until its own data is loaded back in.

**Thread vs process switch.** Switching between two threads of the **same** process only swaps registers and stacks; the memory stays the same, and much cached data is still useful. Switching between processes also changes the whole memory map. So a thread switch is cheaper.

The practical rule: a few switches per time slice are fine, but thousands of busy threads on a few cores can spend a real share of time switching instead of working.

> A context switch saves the running process's registers into its process control block and loads the next one's. It costs CPU time with no useful work plus cold caches afterwards. Thread switches within one process are cheaper because memory stays the same.
