A **program** is a file of instructions sitting on disk. A **process** is that program while it is running.

Why care: "Program vs process?" is a standard fresher question, and every later topic (threads, scheduling, memory) is about processes.

Think of a recipe and the cooking. The recipe in a book does nothing. Cooking is the recipe in action, with a stove, pans and a current step. A program is the recipe; a process is the cooking.

Here is what happens when you start a program. The **operating system** (OS) copies its instructions from the disk into memory (RAM). It then wraps them in a process, which has:

- a **process ID** (PID): a number the OS uses to name it, such as `4120`;
- its **own memory**: the copied code plus its data, such as variables;
- a **program counter**: a marker for which instruction runs next;
- **resources** such as the files it has open.

```python
import os
print(os.getpid())   # 4120  (a different number every run)
```

Run that script twice, at the same time, and you get two processes from one program. Each has its own PID and its own memory. If one changes a variable, the other does not see it. This is why two open windows of the same editor can hold different text.

When a process ends, the OS frees its memory and closes its files. The program file is still on disk, ready to run again.

| | program | process |
|---|---|---|
| lives | on disk | in memory |
| state | passive | running |
| how many | one file | any number |
| lifetime | until deleted | until it exits |

> A program is a passive file of instructions on disk; a process is a program in execution, with its own PID, memory, program counter and open files. One program can run as many independent processes.
