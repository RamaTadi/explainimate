A **compiler** translates your whole program into machine code once, before it runs. An **interpreter** reads your program and carries out each line as it goes, every time it runs.

Why care: "Compiler vs interpreter?" and "Is Java compiled or interpreted?" are classic fresher questions.

Some background. The **CPU**, the chip that runs programs, only understands **machine code**: very simple numbered instructions. Code written by people must be translated into it. There are two basic ways.

**Compiling.** The compiler reads the whole program, checks it, and writes a file of machine code. This is called building. Running the program means the CPU runs that file directly, with no translation, so it is fast every time. C, C++, Go and Rust usually work this way.

**Interpreting.** The interpreter is itself a program. It reads your source, works out what the next line means and does it, then moves on. There is no machine-code file; the translating happens again on every run.

The difference shows when there is a mistake:

```python
x = 2
y = x * 10
prnt(y)     # typo: there is no function called prnt
```

Run by an interpreter, lines 1 and 2 run, and the error appears only when line 3 is reached. In a compiled language, the same kind of mistake stops the build, and nothing runs at all.

The trade-offs:

- Compiled: fast at run time and many errors are caught early. But you rebuild after each change, and a build for one kind of machine does not run on another.
- Interpreted: starts at once and the same file runs anywhere the interpreter exists. But it runs slower, and some errors show up late.

Many languages mix both. Java and Python first compile source into **bytecode**: compact instructions for a **virtual machine**, a program that acts like a simple CPU. The virtual machine then runs the bytecode. Java's virtual machine also compiles busy parts of the program into machine code while it runs. So "compiled" or "interpreted" describes how a language is usually run, not the language itself.

> A compiler translates the whole program to machine code before it runs; an interpreter executes the source as it goes, translating on every run. Java is both: compiled to bytecode, then run by the Java virtual machine, which also compiles hot code to machine code.
