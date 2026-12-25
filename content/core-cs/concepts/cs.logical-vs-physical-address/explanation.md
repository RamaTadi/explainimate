A **logical address** is the address your program uses. A **physical address** is the real spot in the RAM chips. A piece of hardware called the **MMU** (memory management unit) turns the first into the second on every memory access.

Why care: "Logical vs physical address, and what does the MMU do?" is a classic first question on memory management. It is the idea that paging and virtual memory build on.

**Why two kinds of address?**

Many processes sit in RAM at once, and the operating system (OS) decides where each one goes. A program cannot know in advance where it will land. So every program is written as if its memory starts at 0. Those numbers are logical addresses (also called virtual addresses).

**The simplest MMU: base and limit**

The MMU sits between the CPU and RAM. For the running process it holds two numbers:

- **base**: where the process starts in physical RAM.
- **limit**: how big its memory is.

On each access it checks, then adds:

```text
process A: base = 4000, limit = 1000   (illustrative numbers)
logical 100   -> 100 < 1000, so physical = 4000 + 100 = 4100
logical 1200  -> 1200 >= 1000, so refuse: trap to the OS
```

A **trap** is a forced jump into the OS. Here the OS usually ends the program with an error, because it reached outside its own memory.

**What this buys**

- **Relocation**: the OS can load a process anywhere, or move it, and only the base changes. The program's code stays the same.
- **Protection**: when process B runs, the OS loads B's base (say 7000). B's logical address 100 becomes physical 7100. Both programs use "address 100", yet they touch different memory, and neither can even name the other's.

**With paging**

Paging keeps the same split but makes it finer. Instead of one base for the whole process, the MMU looks up each page's frame in the process's page table. The program still sees one tidy range starting at 0.

> A logical address is what the program uses, counted from 0 in its own memory; a physical address is the real RAM location. The MMU translates every access, adding a base or looking up the page table, and traps addresses outside the process.
