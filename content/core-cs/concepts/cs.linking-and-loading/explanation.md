The **linker** joins separately compiled pieces of a program into one executable file. The **loader** later puts that file into memory and starts it.

Why care: "Static vs dynamic linking?" and "What does a loader do?" are common questions, and they explain errors like "undefined reference" and "library not found".

Take a C program in two files. `main.c` defines `main`, which calls `helper` from `util.c` and `printf` from the C library.

**1. Compile each file separately.** Each source file becomes an **object file**: machine code with holes. `main.o` contains `main`, but it does not know where `helper` and `printf` are. It just lists them as names it needs.

**2. Link.** The linker reads all the object files, matches every needed name to the piece that defines it, fills each hole with a real address, and writes one **executable**. If no piece defines a name, linking fails:

```
undefined reference to `helper'
```

That is a build-time error. No program is produced, so nothing runs.

**3. Libraries: static or dynamic.** Where does `printf` come from?

- **Static linking** copies the library code into the executable. The file is bigger but self-contained. To get a library bug fix, you must rebuild.
- **Dynamic linking** only records "this program needs `libc.so`", a **shared library**. The file is smaller, one copy of the library serves every program on the machine, and updating it fixes them all. But if the library is missing, the program fails to start.

**4. Load.** When you run the program, the **loader**, part of the operating system, sets up the new process's memory. It maps the program's code and data into it, maps in the shared libraries, fills in their addresses, and jumps to the program's starting point, which then calls `main`. "Map" means arranging for parts of a file to appear at addresses in memory, read in as they are needed.

> The linker combines object files and libraries into one executable by resolving each name to an address. Static linking copies library code in; dynamic linking leaves shared libraries to be joined at start-up. The loader maps the program and its libraries into memory and starts it.
