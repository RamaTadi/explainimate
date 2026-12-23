The shell makes a new process, the kernel swaps in your program, and the program's code is pulled into memory only as it is used.

Why care: "what happens when you run `./a.out`?" checks whether you can join fork, exec, loading and paging into one story.

```c
/* hello.c */
#include <stdio.h>
int main(void) { printf("hi\n"); return 0; }
```

```bash
$ gcc hello.c        # compile: produces the file a.out
$ ./a.out
hi
$ echo $?            # exit status of the last program
0
```

Here is the chain for `./a.out`:

1. **The shell forks.** It calls `fork()`, creating a child process that is a copy of the shell. The parent calls `wait()` and sleeps.
2. **The child execs.** It calls `exec("./a.out")`. The kernel checks the file may be run, discards the copied shell's memory and gives the process a fresh, empty **address space**: the range of memory addresses it can use. The PID (process ID) stays the same.
3. **The loader maps the program.** The file's header says where the code and data belong. The kernel **maps** them: it adds page-table entries pointing at the file, marked "not in RAM yet". Nothing is read from disk. If the program uses **shared libraries**, such as the C library that provides `printf`, a small **dynamic loader** maps them the same way and connects the calls.
4. **The stack is set up** with the command-line arguments, and the CPU jumps to the program's first instruction, in user mode.
5. **Page faults pull the code in.** That first instruction is on a page that is not in RAM, so the CPU raises a **page fault**. The OS reads the page from disk, fixes the page table and re-runs the instruction. Each new page is loaded the first time it is touched: **demand paging**.
6. **main runs.** Start-up code from the C library calls `main`, which prints `hi`.
7. **Exit.** `main` returns 0; the process exits, the kernel frees its memory, and the shell's `wait()` returns that status. The shell prints the next prompt.

> The shell forks; the child execs a.out, so the kernel builds a fresh address space and maps the file and its shared libraries without reading them. The CPU jumps in, page faults load code on demand, main runs, the process exits, and the shell's wait returns.
