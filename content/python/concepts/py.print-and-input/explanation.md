`print()` shows values on the screen. `input()` asks the person running the program to type something. Together they let a program talk to its user.

**print()** takes one or more values, separated by commas, and writes them on one line with a space between them:

```python
name = "Asha"
print("Hi,", name)        # Hi, Asha
print(2 + 3)              # 5
```

After printing, `print()` moves to a new line, so the next print starts underneath.

**input()** shows an optional message (called a **prompt**), waits until the user presses Enter, and gives back what they typed:

```python
name = input("Your name? ")   # user types: Asha
print("Hello", name)          # Hello Asha
```

**The catch: input() always gives back a string.** A string (`str`) is text. Even if the user types digits, you get text, not a number:

```python
age = input("Age? ")      # user types: 20
print(type(age))          # <class 'str'>
print(age + 1)            # TypeError: can only concatenate str (not "int") to str
```

The value is `"20"`, two characters of text. Python will not add the number 1 to text, so it stops with a `TypeError` (an error that means "these types do not work together").

**The fix is to convert.** `int()` turns text made of digits into an integer (a whole number). Use `float()` instead if decimals are allowed:

```python
age = int(input("Age? "))   # "20" becomes 20
print(age + 1)              # 21
```

Read it from the inside out: `input()` runs first and returns `"20"`, then `int()` turns that into `20`.

Why does input not guess? Because it cannot know what you meant. `"007"` could be a number or a code name. Python gives you exactly the characters typed and lets you decide what they are.

> "`print()` writes values to the screen; `input()` reads a line the user types and always returns a string. To do maths with it, convert it first with `int()` or `float()`."
