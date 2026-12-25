A **bit** is the smallest piece of data a computer stores: a single switch that is either 0 (off) or 1 (on). Eight bits side by side make a **byte**.

Why care: every number, letter, pixel and file is stored as bits. Interviews open with "how is a number stored in binary?" and "what does 64-bit mean?"

**Binary** is counting with only two digits. In our everyday decimal system, each position is worth ten times the one to its right (ones, tens, hundreds). In binary, each position is worth **double** the one to its right. For one byte, the eight positions are worth:

```
128  64  32  16   8   4   2   1
  0   0   0   0   1   1   0   1    ->  8 + 4 + 1 = 13
```

To read a binary number, add up the positions that hold a 1. You can check this in Python:

```python
print(bin(13))           # 0b1101
print(int("1101", 2))    # 13
```

How many values fit? Each bit has 2 states, so n bits give 2 × 2 × … = 2ⁿ different patterns. Adding one bit **doubles** the count.

- 8 bits (one byte): 256 values, 0 to 255.
- 16 bits: 65,536 values.
- 32 bits: about 4.3 billion values.
- 64 bits: about 18 billion billion values.

When people say a computer is **32-bit or 64-bit**, they mean the width of the numbers the CPU (the chip that runs instructions) works on in one step, and of the memory addresses it uses. A memory address is a number that names one byte of memory. With 32-bit addresses there are only about 4.3 billion names, so a 32-bit system can reach about 4 GB of memory. 64-bit addresses remove that limit for any real machine.

The rule of thumb: when a value overflows (gets too big for its bits), you need more bits, and every extra bit doubles the range.

> A bit is a 0 or 1; a byte is 8 bits. In binary each position is worth double the one to its right, so a number is the sum of its 1 positions. n bits give 2ⁿ values: a byte holds 0 to 255, and 64-bit means 64-bit numbers and addresses.
