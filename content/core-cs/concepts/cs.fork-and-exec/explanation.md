On Unix-like systems (Linux, macOS) a new process is made in two steps: **fork()** makes a copy of the running process, and **exec()** swaps the copy's program for a different one.

Why care: fork and exec are classic interview questions, and they are exactly how your shell runs every command.

```python
import os

x = 10
pid = os.fork()                  # one process goes in, two come out
if pid == 0:                     # child: fork returned 0
    x += 1
    print("child:  x =", x, flush=True)
    os.execvp("echo", ["echo", "hi from echo"])   # replace this program
    print("never printed")
else:                            # parent: fork returned the child's id
    os.waitpid(pid, 0)           # wait for the child to finish
    print("parent: x =", x)
# child:  x = 11
# hi from echo
# parent: x = 10
```

**fork** is a system call that creates a **child** process: a copy of the **parent** with the same code, the same variable values and the same next line. Both continue from the line after `fork()`. The only difference is the return value: the parent gets the child's **PID** (process ID, the number the OS uses to name a process), and the child gets **0**. That is how each knows which branch to take.

The copies are separate: the child's `x += 1` does not change the parent's `x`. Copying all memory would be slow, so the OS uses **copy-on-write**: parent and child share the same memory pages until one of them writes, and only then is that page copied.

**exec** replaces the program running in the current process with a new program. The PID stays the same, but the code, data and stack are thrown away and the new program starts from its beginning. If exec succeeds it never returns, which is why "never printed" is never printed.

A shell running `ls` does all three: fork, exec `ls` in the child, and the parent **waits** for the child to finish.

Counting forks: every process that runs a `fork()` line doubles. Three `fork()` calls in a row give 2 × 2 × 2 = **8** processes.

> fork() clones the calling process; both continue from the same line, but it returns the child's PID in the parent and 0 in the child. exec() replaces the current program with a new one, keeping the PID. A shell forks, execs in the child, and waits.
