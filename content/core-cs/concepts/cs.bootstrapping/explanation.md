**Booting** is what a computer does between pressing the power button and showing the login screen: it loads the operating system (OS) into memory and starts it.

Why care: "What happens when you switch on a computer?" is a classic first OS question, and it shows you know how the pieces fit together.

The puzzle: RAM, the computer's main working memory, forgets everything when the power is off. At power-on it is empty, so there is no program to run. The OS sits on the disk, but reading a disk and finding a file takes a program too. Who loads the first program?

The answer is a **relay**: each small program loads a bigger one and hands over control.

1. **Firmware.** The CPU (the chip that runs instructions) starts running a program stored on a chip on the motherboard. That chip keeps its contents without power. On PCs this firmware is called the BIOS (basic input/output system) or its modern replacement, UEFI.
2. **Hardware check.** The firmware tests the memory, keyboard and disks. This is the power-on self-test.
3. **Bootloader.** Following its boot order (which disk to try first), the firmware copies a small **bootloader** from the disk into RAM and jumps to it.
4. **Kernel.** The bootloader knows where the **kernel**, the core of the OS, is stored. It copies the kernel into RAM and jumps to it.
5. **Setup.** The kernel takes control of the hardware: it sets up memory management, starts device drivers (code that talks to each device) and opens the disk's file system.
6. **First process.** The kernel starts the first ordinary program, often called init, with process ID 1. Every other process descends from it.
7. **Login.** init starts background services and finally the login screen.

The name comes from "pulling yourself up by your own bootstraps": the computer starts itself with a tiny program that loads a bigger one.

> Booting is a relay. At power-on RAM is empty, so the CPU runs firmware from a chip; it checks the hardware and loads a bootloader from disk, which loads the kernel. The kernel sets up the hardware and starts the first process, which starts services and the login screen.
