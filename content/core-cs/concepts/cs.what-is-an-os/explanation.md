An **operating system** (OS) is the software that sits between your programs and the hardware. Windows, macOS, Linux, Android and iOS are all operating systems.

Why care: "What is an OS and what are its main functions?" is the first operating-systems question in almost every fresher interview.

Picture a laptop running a browser, a music player and a text editor at once. There is one CPU (the chip that runs instructions), one memory (RAM, the fast short-term storage that running programs use) and one disk (long-term storage for files). All three programs want all three, all the time.

If each program drove the hardware itself, chaos follows. Two programs could write to the same spot on the disk. One stuck program could keep the CPU forever. A bug in the music player could overwrite the browser's data.

So programs never touch the hardware. They **ask the OS**, and the OS does the work for them:

- **Shares the CPU.** It gives each program a short turn, many times a second, so they all seem to run at once.
- **Manages memory.** It gives each program its own region and blocks access to anyone else's.
- **Hides the hardware.** A program says "save `notes.txt`"; the OS turns that into blocks on the disk. Files and folders are an idea the OS invents.
- **Drives devices.** Keyboard, screen and network card are all reached through the OS.
- **Protects.** Every request is checked, so one buggy program cannot damage the others.

In short, the OS is two things: a **referee** that shares and protects, and a **simplifier** that hides messy hardware behind easy ideas like files and running programs.

Operating systems also come in types. A batch OS runs queued jobs one after another with no user. A multitasking OS, like your laptop's, runs many programs at once. A real-time OS, used in cars and medical devices, guarantees a response within a fixed deadline.

> An operating system is the software layer between programs and hardware. It shares the CPU, memory and devices among programs, isolates them from each other, and hides the hardware behind abstractions like files and processes.
