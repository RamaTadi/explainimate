Python does not run your `.py` text directly. It first **compiles** (translates) it into **bytecode**: a list of small, simple instructions. Then a loop inside Python, the **virtual machine**, carries out those instructions one by one.

Why care: "What are `.pyc` files?" and "What is the Python virtual machine?" are common questions. The answers complete the "Python is interpreted" picture.

```python
# helpers.py
def add(a, b):
    return a + b
```

```python
import dis
import helpers
dis.dis(helpers.add)   # show the bytecode of add
# LOAD_FAST   a        push the value of a
# LOAD_FAST   b        push the value of b
# BINARY_OP   +        add the top two values
# RETURN_VALUE         hand back the result
```

(This listing is simplified; the exact instructions differ a little between Python versions.)

**Three stages.**

1. **Compile.** Python reads the source text, checks the grammar, and turns each function and line into bytecode instructions. A typo such as a missing `:` is caught here, before any line runs. That is why a `SyntaxError` stops the whole file at once.
2. **Cache.** When you `import helpers`, Python saves the bytecode as a **`.pyc` file** in a `__pycache__` folder next to the source. Next time, if `helpers.py` has not changed, Python loads the `.pyc` and skips compiling. The script you run directly is compiled fresh each time and not cached.
3. **Execute.** The **virtual machine** is a loop: fetch the next instruction, do it, move on. It keeps working values on a **stack**, a pile where the last value put on is the first taken off. For `add(2, 3)`: push 2, push 3, pop both and push 5, return 5.

It is called a *virtual* machine because the instructions are for this software loop, not for your computer's processor. So the same bytecode works on any computer, but it is tied to the Python version that made it.

**What `.pyc` files do not do.** They make *starting* a program faster, because compiling is skipped. They do not make your code *run* faster: the same instructions are executed either way. They are safe to delete: Python rebuilds them, and projects normally keep them out of version control.

> "Python compiles source to bytecode, simple instructions for its virtual machine, a loop that executes them one by one using a stack. Imported modules' bytecode is cached in `__pycache__/*.pyc` so later imports skip compiling; it speeds up loading, not execution."
