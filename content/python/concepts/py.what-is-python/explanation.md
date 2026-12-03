**Python** is a programming language: a way of writing instructions that a computer can follow. You write the instructions in a plain text file, usually ending in `.py`. This file is called your **source code**.

A computer cannot follow Python text directly. A program called the **interpreter** does it for you. It reads your file and carries out the instructions **one line at a time, from top to bottom**.

```python
name = "Asha"
print("Hi,", name)
print(2 + 3)
```

Run this file and the interpreter prints:

```
Hi, Asha
5
```

Line 1 stores the text `"Asha"` under the name `name`. Line 2 shows a message on the screen. Line 3 works out `2 + 3` and shows the answer. Nothing happens in a different order: the interpreter finishes one line before it starts the next.

**Interpreted vs compiled.** Some languages (like C) need a separate step first: a **compiler** translates the whole program into machine instructions, and you run the result later. With Python you just run the file; the interpreter translates and runs it as it goes. That is why Python is called an **interpreted language**, and why you can try ideas quickly. (Python quietly prepares your code before running it, so "interpreted" is a simplification, but it is the right way to think about it.)

If a line has a mistake, the interpreter stops there and prints an **error** that names the line. Lines before the mistake have already run.

> "Python is an interpreted language: the interpreter reads the source file and executes it line by line, so there is no separate compile step for the programmer."
