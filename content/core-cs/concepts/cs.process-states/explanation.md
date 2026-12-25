A process, a program that is running, is not always using the CPU (the chip that runs instructions). The operating system (OS) tracks which **state** each process is in, and moves it between states as things happen.

Why care: "Explain the process states" is one of the most asked OS questions, and the follow-up "can a process go from waiting straight to running?" catches many people.

The five states:

- **New**: the OS is creating the process and setting up its record.
- **Ready**: it could run right now, but it is waiting in line for a CPU core.
- **Running**: its instructions are executing on a core. One process per core at a time.
- **Waiting** (also called blocked): it cannot continue until something happens, such as a file read finishing or a key press.
- **Terminated**: it has finished, and the OS is cleaning up.

What moves a process:

| from → to | what happened |
|---|---|
| new → ready | the OS finished creating it |
| ready → running | the **scheduler** (the part of the OS that picks who runs next) picked it |
| running → ready | its time slice ran out; a timer let the OS take the CPU back |
| running → waiting | it asked for input/output (I/O), such as reading a file |
| waiting → ready | the I/O finished |
| running → terminated | it exited |

For example, this Python line:

```python
text = open("big.csv").read()
```

The process is running, asks the disk for data and moves to **waiting**. The CPU runs other processes meanwhile. When the disk is done, the process becomes **ready**, and runs again when the scheduler picks it.

The key rule: **only ready leads to running**. A process that finishes waiting does not jump back onto the CPU; another process may be using it, and only the scheduler hands out the CPU. Notice also the difference between the two ways of leaving running: a process whose time ran out goes to ready, because it could still run; a process waiting for I/O goes to waiting, because it could not.

> A process moves through new, ready, running, waiting and terminated. The scheduler moves ready to running; the timer moves running back to ready; an I/O request moves running to waiting; when the I/O completes it returns to ready, never straight to running.
