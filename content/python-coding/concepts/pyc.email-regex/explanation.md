**Problem.** Return `True` when the whole text has the shape `name@domain.ending`, and `False` otherwise.

| text | expected | why |
|---|---|---|
| `mia.roy@mail.co.in` | `True` | every part is there |
| `omar@shop` | `False` | no dot and ending |
| `zoe@@mail.com` | `False` | two `@` signs |
| `li@mail.com now` | `False` | extra text at the end |

```python
import re

EMAIL = r"[\w.+-]+@[\w-]+(\.[\w-]+)+"

def is_valid(text):
    return re.fullmatch(EMAIL, text) is not None

for t in ["mia.roy@mail.co.in", "omar@shop",
          "zoe@@mail.com", "li@mail.com now"]:
    print(t, is_valid(t))
```

**The idea.** A **regular expression** (regex) is a pattern that describes text. Read this one from left to right:

| piece | meaning |
|---|---|
| `[\w.+-]+` | the name: one or more letters, digits, or `_ . + -` |
| `@` | exactly one at sign |
| `[\w-]+` | the domain: letters, digits, `_` or `-`, no dot |
| `(\.[\w-]+)+` | a dot and a word, one or more times |

`\w` means a letter, digit or underscore. A plain `.` in a regex means "any character", so a real dot is written `\.`. The `r` before the quotes tells Python to leave the backslashes alone.

**Trap: `match` instead of `fullmatch`.** `re.match` only checks that the **start** of the text fits. It accepts `li@mail.com now`, because `li@mail.com` fits and the rest is ignored. `re.fullmatch` requires the pattern to cover the whole text.

**How strict should it be?** The full rules for email addresses are long, and some unusual valid addresses fail this pattern. It also lets a few odd ones through, such as a name that starts with a dot. Say so, and keep the pattern readable. A pattern checks only the **shape**. Whether the mailbox exists can only be tested by sending a confirmation email.

> "I match a name, one at sign, a domain, and at least one dot plus word, and I use fullmatch so nothing is left over. That checks the shape. To know the address is real, I'd send a confirmation email."
