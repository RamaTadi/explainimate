A URL shortener turns a long address into a short one like `sho.rt/Q1O`. The short part, the **code**, is the key of a table that maps each code to its long URL. So every code must be short and must never be handed to two different URLs.

Why care: "design a URL shortener" is the most common system design question, and "how do you make the code?" is its core.

**Short means base62.** Use the 62 characters `0-9`, `a-z` and `A-Z`. Each character has 62 choices, so 7 characters already give about 3.5 trillion codes.

**Approach 1: a counter, written in base62.** Take a unique number from an ID generator and write it in base 62, the way you write a number in base 10: divide by 62 repeatedly and turn each remainder into a character.

```python
ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"

def base62(n):
    code = ""
    while n:
        n, r = divmod(n, 62)   # quotient and remainder
        code = ALPHABET[r] + code
    return code

print(base62(200000))  # Q1O
print(base62(200001))  # Q1P
```

A number is never reused, so **a code can never collide** and nothing has to be checked before saving. The catch: consecutive codes are guessable, so anyone can walk through all links. Scrambling the number first fixes that.

**Approach 2: hash the long URL** and keep the first few characters. A **hash** turns any text into a fixed-looking jumble, always the same for the same input. So the same URL always gets the same code. But different URLs can share the first characters: `example.com/article/15` and `/article/70` both start `4b2` in an MD5 hash. That is a **collision**.

So every hashed write must look the code up first. If a different URL already owns it, add some extra text (a salt) to the URL, hash again, and retry. Random codes need the same check.

**Rule of thumb:** prefer counter plus base62. Its uniqueness comes from how it is built, not from checking.

> I'd take a unique number from an ID generator and encode it in base62: 7 characters give trillions of codes and they never collide. Hashing the URL also works, but truncated hashes collide, so each write must check and retry.
