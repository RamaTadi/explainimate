Try this in Python:

```python
print(0.1 + 0.2)          # 0.30000000000000004
print(0.1 + 0.2 == 0.3)   # False
```

This is not a Python bug. Almost every programming language gives the same answer, because of how computers store decimals.

**Computers store floats in binary.** A float (a number with a decimal point) is stored in **binary**: base 2, using only the digits 0 and 1. In base 10 some fractions never end: 1/3 is 0.3333… forever, so you have to cut it off somewhere. In base 2 the same thing happens to 1/10. In binary, 0.1 is

```
0.000110011001100110011…   (the 0011 repeats forever)
```

A float has a **fixed number of binary digits**, so the pattern is chopped off. The stored value is very slightly different from 0.1:

```python
print(f"{0.1:.20f}")      # 0.10000000000000000555
```

The same happens to 0.2 and 0.3. When you add the stored 0.1 and the stored 0.2, the tiny errors add up and the sum lands a hair away from the stored 0.3. `==` asks "exactly equal?", so it says False.

Python normally *prints* floats rounded so that `0.1` looks like `0.1`. The tiny error is still there; you just see it when it grows big enough to show, like in `0.30000000000000004`.

**How to compare floats safely: allow a tolerance.** Instead of asking "exactly equal?", ask "close enough?". The standard tool is `math.isclose`:

```python
import math
print(math.isclose(0.1 + 0.2, 0.3))   # True
```

It returns True when the two numbers are within a tiny relative distance of each other. Think of it as drawing a narrow band around 0.3 and checking that the answer falls inside.

For money and other values that must be exact in decimal, use the `decimal` module, which stores decimal digits instead of binary ones: `Decimal("0.1") + Decimal("0.2")` is exactly `Decimal("0.3")`. Or count in whole cents with ints.

> "Floats are stored in binary with a fixed number of digits, and 0.1 has no exact binary form, so it is rounded. The rounding errors make 0.1 + 0.2 slightly more than 0.3. Compare floats with `math.isclose`, and use `Decimal` or integer cents for money."
