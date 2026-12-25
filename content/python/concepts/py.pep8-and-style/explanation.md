**PEP 8** is Python's official style guide: a short document of agreed rules for how Python code should look. (A PEP, "Python Enhancement Proposal", is a design document; number 8 is the one about style.)

Why care: code is read far more often than it is written. When everyone follows the same layout, any Python programmer can read your code without first decoding your habits. Interviewers ask "what is PEP 8?" and look for style in every code sample you write.

Both functions below run and return the same answer. Only one is easy to read.

```python
# works, but hard to read
def CalcTotal( Prices,taxRate ):
  Total=0
  for P in Prices :Total+=P*(1+taxRate)
  return Total

# PEP 8 style
def calc_total(prices, tax_rate):
    total = 0
    for price in prices:
        total += price * (1 + tax_rate)
    return total
```

**The rules you use every day**
- **Names:** `snake_case` (lowercase words joined by underscores) for functions and variables, `CapWords` for classes such as `ShoppingCart`, `UPPER_CASE` for constants such as `MAX_ITEMS`.
- **Indentation:** 4 spaces per level, never tabs mixed with spaces.
- **Spacing:** one space around `=`, `+=` and comparison operators, one space after a comma, no space just inside brackets.
- **One statement per line**, and lines kept short (the guide says at most 79 characters).
- **Descriptive names:** `price`, not `P`.
- Two blank lines between top-level functions and classes; imports at the top of the file.

**Why it matters, not just how.** Style changes nothing about what the code does. Python runs both versions identically. The benefit is entirely for people: fewer misreadings, smaller code reviews, and diffs (the lines changed between two versions) that show real changes instead of spacing noise.

**Don't do it by hand.** A **formatter** is a tool that rewrites your file into a consistent style automatically; a linter is a tool that points out style and simple correctness problems. Teams run them on every commit, so code review can focus on whether the code is correct instead of arguing about spaces.

> "PEP 8 is Python's style guide: snake_case for functions and variables, CapWords for classes, UPPER_CASE constants, 4-space indents, spaces around operators, short lines. It doesn't change behaviour; it makes code readable, and teams enforce it with a formatter."
