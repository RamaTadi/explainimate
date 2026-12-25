A **system call** is how a program asks the kernel, the core of the operating system (OS), to do something the program is not allowed to do itself.

Why care: programs run in user mode, where touching the disk, the network or another program is blocked. Every file you open, every byte you send and every process you start goes through a system call. "What is a system call? Give examples" is a staple question.

The smallest example, in Python:

```python
import os
fd = os.open("notes.txt", os.O_RDONLY)   # system call: open
data = os.read(fd, 100)                  # system call: read
os.close(fd)                             # system call: close
print(data)                              # b'hello\n'
```

`fd` is a **file descriptor**: a small number the kernel hands back to name the open file.

What happens inside `os.read(fd, 100)`:

1. A small library function puts the request in the CPU's **registers** (tiny storage slots inside the CPU): which system call ("read") and its arguments (`fd`, 100).
2. It runs a special **trap** instruction. The CPU switches to kernel mode and jumps to the kernel's system-call handler, an entry point the kernel chose.
3. The handler looks up which kernel code serves "read" and **checks** the arguments: is `fd` really a file this program opened?
4. The kernel fetches the bytes, from the disk if needed. The program waits meanwhile.
5. The kernel copies the bytes into the program's memory, puts the result in a register, switches back to user mode and returns. The program carries on at the next line.

Common system calls by job:

- **Files**: open, read, write, close.
- **Processes**: fork (copy a process), exec (run a new program), exit, wait.
- **Memory**: ask the kernel for more memory.
- **Network**: socket, send, receive.

One cost to remember: a system call is slower than an ordinary function call, because of the mode switch and the checks. So libraries **batch** work. `print()` is not itself a system call: Python collects text in a buffer and makes one `write` call per batch, such as per line.

> A system call is a user program's request to the kernel. The program puts the call and its arguments in registers and runs a trap instruction; the CPU enters kernel mode, the kernel checks and does the work, then returns the result and switches back to user mode. Examples: open, read, write, fork, exec.
