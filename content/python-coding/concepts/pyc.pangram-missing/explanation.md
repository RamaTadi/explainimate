**Problem.** A **pangram** is a text that uses every letter of the alphabet at least once. Given a text, return the letters that are still missing, in alphabetical order. `P` and `p` count as the same letter.

| text | expected output |
|---|---|
| `Pack my box with six dozen jugs` | `['f', 'l', 'q', 'r', 'v']` |

```python
from string import ascii_lowercase

def missing_letters(text):
    present = set(text.lower())
    missing = []
    for letter in ascii_lowercase:
        if letter not in present:
            missing.append(letter)
    return missing

print(missing_letters("Pack my box with six dozen jugs"))
```

`ascii_lowercase` is a ready-made string from Python's `string` module: `"abcdefghijklmnopqrstuvwxyz"`.

**The idea.** Turn the question around. Don't ask "which letter is this?" for every character of the text. Ask "is it there?" for every letter of the **alphabet**.

First put the characters of the text in a **set**, a collection that keeps each value once and answers "is x in here?" quickly. Then walk from a to z and keep the letters that are not in the set. Because the walk goes in alphabetical order, the answer is already sorted.

Spaces, digits and punctuation end up in the set too. They do no harm, because we never ask about them.

**Trap: forgetting `.lower()`.** The only p in this text is the capital `P`. To Python, `"P"` and `"p"` are two different characters, so without `.lower()` the letter p would be reported as missing.

**Shorter version.** Subtracting one set from another removes everything the second one contains:

```python
text = "Pack my box with six dozen jugs"
print(sorted(set(ascii_lowercase) - set(text.lower())))
```

The result of a set subtraction has no fixed order, so it needs `sorted`.

**Cost.** One pass over the text's n characters, then 26 quick checks: O(n).

> "I put the lower-cased characters in a set, then walk the alphabet and collect every letter that isn't in it. That is O(n), and an empty result means the text is a pangram."
