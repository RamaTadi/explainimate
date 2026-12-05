In Python, **everything is an object**: numbers, strings, lists, functions, even classes. Each one is a thing in memory with a **type**, its own data, and methods you can call with a dot.

Why care: this one idea explains why you can pass a function to another function, store a class in a list, or call a method on the number `5`. "What does *everything is an object* mean?" is a common opening question.

```python
class Dog:
    pass

def greet():
    return "hi"

type(5)        # <class 'int'>
type("hi")     # <class 'str'>
type(greet)    # <class 'function'>
type(Dog())    # <class '__main__.Dog'>
type(Dog)      # <class 'type'>
type(int)      # <class 'type'>
type(type)     # <class 'type'>

(5).bit_length()   # 3: even 5 has methods
greet.__name__     # 'greet': a function has attributes
```

**`type(x)` gives back the class of `x`.** A **type** and a **class** mean the same thing in Python: the blueprint that says what an object is and what it can do. `type(5)` is `int`, so `5` is an object built from the class `int`, and it has `int`'s methods.

**Follow the chain upwards.** Ask "what is your type?" again and again:

1. `5` is made from the class `int`.
2. `greet` is made from the class `function`.
3. A `Dog()` object is made from the class `Dog`.
4. `Dog`, `int` and `function` are **objects too**: each one is made from the class `type`.
5. `type` is the end of the chain: its type is itself.

So a class is not just a description in your file. A `class` statement runs and **builds a class object**, and `type` is the class that classes are made from.

**What this lets you do.** Because functions and classes are ordinary objects, you can treat them like any value:

```python
things = [5, greet, Dog]   # a list holding a number, a function and a class
things[1]()                # 'hi'
things[2]()                # a new Dog object
```

Assigning, passing, returning and storing work the same for all of them. Decorators, callbacks and plugin systems all rely on this.

> "In Python every value is an object with a type and attributes, including functions and classes. `type(x)` returns its class; classes themselves are objects whose type is `type`, and `type` is its own type."
