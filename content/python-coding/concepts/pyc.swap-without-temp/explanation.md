**Problem.** Two variables hold a number each. Exchange the values without creating a third variable.

| before | after |
|---|---|
| `a = 5`, `b = 9` | `a = 9`, `b = 5` |

**The Python way**

```python
a, b = 5, 9
a, b = b, a
print(a, b)   # 9 5
```

Python works out the **whole right side first**. It reads `b` and `a` and holds the pair `(9, 5)`. Only then does it put the values into the names on the left. Nothing is overwritten before it has been read.

**The arithmetic way**

Interviewers often ask for this one, because it works in languages without the line above.

```python
a, b = 5, 9
a = a + b     # 14: the sum holds both numbers
b = a - b     # 14 - 9 = 5
a = a - b     # 14 - 5 = 9
print(a, b)   # 9 5
```

The sum 14 remembers both numbers at once. Take one away and the other is left.

**Trap: two plain assignments.**

```python
a, b = 5, 9
a = b         # a is 9, and 5 is gone
b = a         # b gets 9 again
print(a, b)   # 9 9
```

The first line destroys the only copy of 5. The usual fix is a third variable that saves it, which is exactly what the question forbids.

**Which one to write?** The tuple swap. (A **tuple** is a fixed group of values, here `(9, 5)`.) It is one readable line and works for any values, including text. The arithmetic version only works for numbers. Mention that Python does hold the pair for a moment: you add no variable of your own, but the values still have to be kept somewhere.

**Listed in public interview-prep sources:** Infosys; data analyst roles. Sources: [internshala.com](https://internshala.com/blog/infosys-coding-interview-questions-and-answers/).

> "In Python I write a, b = b, a: the right side is read completely before anything is assigned. With arithmetic I store the sum in a, then subtract twice to get each number back."
