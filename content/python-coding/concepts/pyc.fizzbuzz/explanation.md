**Problem.** Print the numbers from 1 to n, one per line, with three replacements:

| number | print instead | example |
|---|---|---|
| multiple of 3 | `Fizz` | 9 → `Fizz` |
| multiple of 5 | `Buzz` | 10 → `Buzz` |
| multiple of both | `FizzBuzz` | 15 → `FizzBuzz` |

```python
def fizzbuzz(n):
    for i in range(1, n + 1):
        word = ""
        if i % 3 == 0:
            word += "Fizz"
        if i % 5 == 0:
            word += "Buzz"
        print(word or i)

fizzbuzz(5)
# 1
# 2
# Fizz
# 4
# Buzz
```

**The idea.** `%` gives the remainder of a division, so `i % 3 == 0` means "i divides evenly by 3".

Start every number with an empty word and run **two separate checks**. A multiple of 3 adds `Fizz`. A multiple of 5 adds `Buzz`. The number 15 passes both checks, so its word becomes `FizzBuzz` without any extra rule.

Python treats an empty string as false, so `word or i` means "the word if there is one, otherwise the number".

`range(1, n + 1)` is needed because `range` stops **before** its second value.

**Trap: the wrong order in an `if`/`elif` chain.** `elif` means "only if nothing above matched". A chain runs just the first branch that is true:

```python
i = 15
if i % 3 == 0:
    print("Fizz")       # 15 stops here
elif i % 5 == 0:
    print("Buzz")
elif i % 15 == 0:
    print("FizzBuzz")   # never reached
# Fizz
```

If you use a chain, test the most specific case first: `i % 15 == 0`. A number divides evenly by 15 exactly when it divides evenly by both 3 and 5.

**Cost.** One step per number: O(n) time.

> "I check 3 and 5 separately and build up a word, so 15 gets both parts by itself. If the word is empty I print the number. With an if/elif chain I would have to test 15 first."
