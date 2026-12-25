Python has three built-in number types: **int**, **float** and **complex**.

**int** (integer) is a whole number: `7`, `-3`, `1000000`. Python integers never **overflow**, meaning they never run out of room and wrap around to a wrong value, as they do in many other languages. An int simply grows to as many digits as it needs:

```python
print(2 ** 100)    # 1267650600228229401496703205376  (every digit exact)
```

The only limit is your computer's memory. Bigger numbers just take more memory and a little more time.

**float** (floating-point number) is a number with a decimal point: `3.14`, `-0.5`, `2.0`. A float is stored in a **fixed amount of space**, so it keeps only about 16 significant digits. Very large or very small floats are shown in **scientific notation**, where `e+30` means "times 10 to the power 30":

```python
print(2.0 ** 100)  # 1.2676506002282294e+30  (only the first digits kept)
```

So an int gives exact whole numbers of any size, while a float gives a wide range with limited precision. That limit is why some float sums come out slightly off, which has its own lesson.

**Mixing them.** When an int and a float meet in a calculation, the answer is a float. Dividing with `/` always gives a float too:

```python
print(1 + 2.0)     # 3.0
print(10 / 2)      # 5.0
```

**complex** numbers have a real part and an **imaginary** part, written with `j` (engineers' notation for the square root of -1). You will rarely need them outside maths and science code, but they are built in:

```python
z = 3 + 4j
print(z.real, z.imag)   # 3.0 4.0
print(abs(z))           # 5.0  (its distance from zero)
```

You can write long numbers with underscores for readability: `1_000_000` is the same int as `1000000`.

> "Python has int, float and complex. Ints have arbitrary precision, so they never overflow. Floats are fixed-size, so they have limited precision, and mixing an int with a float gives a float."
