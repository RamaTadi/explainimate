`if __name__ == "__main__":` means "run this block only when this file is the program being run, not when another file imports it".

Why care: almost every Python script ends with it, and "why do we use it?" is a standard first question.

A file can be used in two ways: run directly (`python circle.py`) or imported by another file (`import circle`). Importing a module runs all of its top-level code, so demo code at the bottom would also run inside every program that imports it:

```python
# circle.py
def area(r):
    return 3.14 * r * r

print("demo:", area(2))     # also prints during `import circle`!
```

**The mechanism.** Python gives every module a built-in variable called `__name__` (the double underscores mark names that Python itself sets). Its value depends on how the file was started:

- run directly: `__name__` is the string `"__main__"`;
- imported: `__name__` is the module's own name, here `"circle"`.

So an `if` on that variable can tell the two cases apart:

```python
# circle.py
def area(r):
    return 3.14 * r * r

if __name__ == "__main__":
    print("demo:", area(2))
```

```
$ python circle.py         # __name__ is "__main__"
demo: 12.56

>>> import circle           # __name__ is "circle"
>>> circle.area(1)          # no demo printed
3.14
```

When you run the file, the condition is true and the demo prints. When another file imports it, the condition is false, the block is skipped, and the importer still gets `area`.

**What goes in the block?** Anything that should happen only when the file is used as a program: a quick demo, reading command-line input, starting the app. A common habit is to put that work in a function and call it:

```python
def main():
    print("demo:", area(2))

if __name__ == "__main__":
    main()
```

The file is then both a reusable module and a runnable script, with no surprise output on import.

> "Python sets `__name__` to `"__main__"` in the file you run and to the module's name when it's imported. Code under `if __name__ == "__main__":` therefore runs only as a script, so importing the file doesn't trigger its demo or start-up code."
