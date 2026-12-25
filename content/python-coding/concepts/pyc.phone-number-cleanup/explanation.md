**Problem.** Bring phone numbers into one format, ten digits written as `415-555-0132`. A leading country code 1 is allowed. Return `None` for anything else.

| input | expected output |
|---|---|
| `(415) 555-0132` | `415-555-0132` |
| `+1 415.555.0198` | `415-555-0198` |
| `1-212-555-0147` | `212-555-0147` |
| `415 555 01` | `None` |
| `415-555-0132 x12` | `None` |

```python
import re

def clean_phone(raw):
    digits = re.sub(r"\D", "", raw)
    if len(digits) == 11 and digits[0] == "1":
        digits = digits[1:]
    if len(digits) != 10:
        return None
    return f"{digits[:3]}-{digits[3:6]}-{digits[6:]}"

print(clean_phone("+1 415.555.0198"))   # 415-555-0198
print(clean_phone("415 555 01"))        # None
```

**The idea.** Don't write a rule for every format. Throw away everything that is not a digit first, and all formats look alike. `re` is Python's module for **regular expressions**, patterns that describe text. `\D` means "any character that is not a digit", and `re.sub` replaces each one with nothing.

Then **validate**: remove one leading 1 if there are 11 digits, and accept only exactly 10. Slices cut the digits into groups of 3, 3 and 4.

**Trap: keeping the last ten digits.** `digits[-10:]` looks like an easy way to drop the country code. But `415-555-0132 x12` has an extension, and its last ten digits give `555-501-3212`, a wrong number that looks right. `None` is better: you can find it and fix it later.

**Also:** store phone numbers as text, not as integers. An integer loses leading zeros.

**Ask first:** which countries, and what to do with extensions? The rule of ten digits fits only some countries.

> "I strip everything except digits, drop an optional country code, and check the length. If it isn't ten digits I return None instead of guessing."
