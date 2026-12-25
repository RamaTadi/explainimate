A **file descriptor** (fd) is a small number that the operating system kernel gives your process to stand for something it has open. That can be a file, a pipe between programs, a network socket or the terminal.

Why care: "what is a file descriptor, and what are stdin, stdout and stderr?" is a common question. It also explains shell redirection and the "Too many open files" error.

```python
import os

fd = os.open("notes.txt", os.O_RDONLY)   # system call: open
print(fd)                                 # 3
data = os.read(fd, 100)                   # read up to 100 bytes from fd 3
os.close(fd)                              # give number 3 back
```

The kernel keeps a **table for each process** that maps numbers to open things. Your program never touches the file directly. It passes the number to system calls like `read`, `write` and `close`, and the kernel looks it up.

Every process starts with three entries already open, the **standard streams**:

- **0 = stdin**, standard input: normally the keyboard.
- **1 = stdout**, standard output: normally the terminal. `print` ends up writing here.
- **2 = stderr**, standard error: also the terminal, but kept separate so error messages do not mix with the real output.

`open` always returns the **lowest free number**. Since 0, 1 and 2 are taken, the first file usually gets **3**, which is why the example prints 3.

**Redirection** works by changing the table before your program starts. In `python app.py > out.txt 2> err.log`, the shell points fd 1 at `out.txt` and fd 2 at `err.log`. The program still writes to 1 and 2 and never knows the difference.

`close` frees the number for reuse. A program that keeps opening files or sockets without closing them **leaks** descriptors. Each process has a limit, and once it is reached, every new open fails with "Too many open files". In Python, `with open(...) as f:` closes the file for you.

> A file descriptor is a small integer that indexes the process's table of open files, pipes and sockets in the kernel. 0, 1 and 2 are stdin, stdout and stderr, so the first file opened usually gets 3.
