In Python a **function is an object**, just like a number or a list. You can give it another name, put it in a list, pass it to another function and return it.

Why care: this is what makes `sorted(words, key=len)`, callbacks and decorators work, and "can you pass a function as an argument?" is a common first question.

```python
def shout(text):
    return text.upper() + "!"

yell = shout                 # a second name, no call
print(yell("hi"))            # HI!

tools = [shout, len]         # functions stored in a list
print(tools[1]("hi"))        # 2

def apply(func, value):
    return func(value)       # call whatever function arrived

print(apply(shout, "ok"))    # OK!
```

**What `def` really does.** `def shout(...)` builds a **function object** (the code plus its parameter list) and binds the name `shout` to it, the same way `x = 5` binds `x` to an int. The name is just a label on the object.

**Name vs call.** `shout` with no parentheses is the function object itself. `shout("hi")` *calls* it and gives back the result. So `yell = shout` copies nothing and runs nothing: it attaches a second name to the same function, and `yell is shout` is `True`.

**Passing a function.** In `apply(shout, "ok")`, the parameter `func` receives the function object. Inside, `func(value)` calls it. `apply` does not know or care which function it got; that is the whole point.

The term for this is **first-class functions**: functions are values with no special restrictions. A function that takes another function as an argument, or returns one, is called a **higher-order function**. You already use them:
- `sorted(words, key=len)` calls `len` on each word to decide the order.
- `map(str.upper, words)` calls `str.upper` on each word.

A common slip is writing `key=len()` instead of `key=len`. The parentheses call the function right away; you want to hand over the function itself.

> "In Python, functions are first-class objects: `def` creates a function object and binds a name to it, so you can alias it, store it, pass it and return it. A function that takes or returns a function is a higher-order function, like `sorted` with `key=`."
