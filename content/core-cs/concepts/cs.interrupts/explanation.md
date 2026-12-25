An **interrupt** is a signal from a hardware device that tells the CPU (the chip that runs instructions): "stop what you are doing for a moment, I need attention."

Why care: interrupts are how a computer reacts to the outside world, such as a key press, a network packet or a finished disk read. They also let the operating system (OS) take the CPU back.

Without interrupts, the CPU would have to **poll**: ask the keyboard "any key yet?" over and over, wasting time. With interrupts, the CPU runs your program and the device speaks up only when something happens.

What the CPU does when an interrupt arrives:

1. It **finishes** the instruction it is running.
2. It **saves its place**: the address of the next instruction and the values in its registers (tiny storage slots inside the CPU).
3. It switches to kernel mode and looks up the right **handler** in a table the kernel set up: keyboard → keyboard handler, disk → disk handler.
4. The handler, short kernel code, runs. For a key press it reads the key and stores it in a buffer.
5. The CPU **restores** the saved place and resumes the program at the next instruction. The program never notices the pause.

One device matters most: the **timer**. It interrupts the CPU many times a second, so the kernel regularly gets control back, even from a program stuck in an endless loop. That is how the OS shares one CPU among many programs.

How do interrupts differ from traps and exceptions? All three stop the current flow and run kernel code; the difference is the cause:

| kind | caused by | when | example |
|---|---|---|---|
| interrupt | a hardware device | any moment | key press, timer tick |
| trap | the program, on purpose | at that instruction | a system call |
| exception | an instruction that failed | at that instruction | divide by zero, bad memory access |

Books vary on the names; the split by cause is what matters.

> An interrupt is a hardware signal that makes the CPU pause: it finishes the current instruction, saves its place, switches to kernel mode, runs the handler and then resumes the program. A trap is a deliberate request such as a system call; an exception is an error caused by an instruction.
