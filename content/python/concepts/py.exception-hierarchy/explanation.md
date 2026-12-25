Every exception in Python is a **class**, and the classes form a family tree through inheritance. An `except` clause catches the class you name **and every class below it**.

Why care: this decides what your `except` actually catches. "What is the base class of all exceptions, and why catch `Exception` instead of `BaseException`?" is a common question.

```python
try:
    {}["missing"]          # raises KeyError
except LookupError:        # KeyError is a kind of LookupError
    print("caught")        # caught
```

**Part of the tree:**

```
BaseException
├── SystemExit           raised by sys.exit()
├── KeyboardInterrupt    raised when you press Ctrl+C
└── Exception            almost every ordinary error
    ├── ArithmeticError
    │   └── ZeroDivisionError
    ├── LookupError
    │   ├── KeyError
    │   └── IndexError
    └── ValueError
```

**How matching works.** When an error is raised, Python checks each `except` clause from top to bottom. A clause matches if the error **is an instance of** the named class, which includes any child class. A `KeyError` *is a* `LookupError`, which *is an* `Exception`, so `except KeyError`, `except LookupError` and `except Exception` all catch it. The **first** matching clause wins.

**`BaseException` vs `Exception`.** `BaseException` is the root of every exception. Directly under it sit `Exception`, the parent of normal program errors, and a few special ones that are signals to stop: `KeyboardInterrupt` (the user pressed Ctrl+C) and `SystemExit` (the program called `sys.exit()`). These are deliberately **not** under `Exception`.

So `except Exception:` catches real errors but still lets the user stop the program. `except BaseException:` or a bare `except:` (which means the same) also swallows Ctrl+C and `sys.exit()`, so a loop with one inside can become impossible to stop.

**Rules of thumb**
- Catch the most **specific** class you can handle, such as `KeyError`.
- Put specific clauses **before** general ones; a general clause first would catch everything and hide the specific one.
- Use `except Exception` only at a top level, such as logging any unexpected error, and never a bare `except:`.

> "Exceptions are classes in a tree rooted at `BaseException`; an `except` catches the named class and its subclasses. Normal errors derive from `Exception`, while `KeyboardInterrupt` and `SystemExit` don't, so catching `Exception` handles errors without blocking Ctrl+C or `sys.exit()`."
