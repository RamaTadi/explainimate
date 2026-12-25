The **kernel** is the core of the operating system (OS): the part that is always in memory and controls the hardware, the memory and every running program. To protect it, the CPU (the chip that runs instructions) can run in two **modes**.

Why care: "What is the kernel?" and "Why do we need two modes?" open many OS interviews, and the answer explains how one crashing app leaves the rest of the machine alive.

- **Kernel mode**: every instruction is allowed. Code can talk to devices directly, read any memory and decide which program owns which memory. Only the kernel runs like this.
- **User mode**: where your programs run, from a browser to a Python script. Ordinary work such as arithmetic, calling functions and using its own memory runs at full speed. But **privileged** instructions, such as driving the disk, and other programs' memory are off limits.

The CPU keeps a flag that says which mode it is in. If a user-mode program tries a privileged instruction, the CPU refuses, hands control to the kernel, and the kernel usually stops the program.

So how does a program read a file? It **asks the kernel**:

```python
text = open("notes.txt").read()   # Python asks the kernel to read the disk
```

Behind that line, the program makes a request through a single controlled entry point, called a system call. A special instruction switches the CPU into kernel mode and jumps to a spot the **kernel** chose, never one the program chose. The kernel checks the request ("is this your file?"), does the disk work, switches back to user mode and returns the data.

Why build it this way:

1. **Protection.** A bug in one app cannot crash the machine, take over a device or read another app's data.
2. **One checked gate.** Every privileged action passes through the kernel's checks, so nothing slips around them.

The cost is small but real: crossing into the kernel and back takes longer than an ordinary function call.

> The kernel is the core of the OS and runs in kernel mode with full hardware access. Programs run in user mode, where privileged instructions are blocked. To do privileged work they ask the kernel through a system call, a controlled gate, which keeps one buggy program from harming the system.
