"Python" is the name of a **language**: the rules for what Python code means. To run that code you need a program that follows those rules, called an **implementation** of Python. There are several. The one almost everybody uses is **CPython**.

Why care: "What is CPython?" and "CPython vs PyPy?" come up in interviews, and the answer explains what "Python is slow" really means.

```python
# squares.py
total = 0
for i in range(10_000_000):
    total += i * i
print(total)
```

```
$ python3 squares.py     # CPython
333333283333335000000
$ pypy3 squares.py       # PyPy: same answer, usually much sooner
333333283333335000000
```

**CPython** is the standard implementation, the one you download from python.org. It is written in the C language, hence the name. It works exactly as the previous lesson showed: compile the source to bytecode, then a virtual machine loop runs the instructions one at a time. New language features and nearly all libraries target it first. When people say "Python", they almost always mean CPython.

**PyPy** is another implementation of the same language. The difference is a **JIT compiler** (just-in-time compiler). While your program runs, PyPy watches which code runs over and over, such as the loop above. It translates that "hot" code into **machine code**, the processor's own instructions, and from then on runs that directly instead of stepping through bytecode. Long-running loops in plain Python can get much faster.

The trade-offs: PyPy starts more slowly and often uses more memory, because the JIT needs time and data to warm up. Libraries partly written in C, such as NumPy, may run slower or not at all, and short scripts gain little.

**Others.** **MicroPython** is a small implementation for tiny devices such as microcontrollers.

**Same program, different routes.** All implementations aim to give the same output for the same code. What differs is *how* they run it, and so their speed, memory use and library support.

**Judgement.** Don't switch just because PyPy "is faster". Consider it for long-running, pure-Python, CPU-heavy work; check your libraries support it; then measure your real program on both.

> "Python is a language; CPython is its standard implementation, written in C, which compiles to bytecode and interprets it. PyPy implements the same language with a JIT compiler that turns hot code into machine code, so long-running pure-Python loops can be much faster, at the cost of start-up time, memory and C-library support."
