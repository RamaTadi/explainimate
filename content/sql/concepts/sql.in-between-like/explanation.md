`IN`, `BETWEEN` and `LIKE` are shortcuts for common WHERE conditions: **IN** checks a list of values, **BETWEEN** checks a range, and **LIKE** checks text against a pattern.

Why care: interviewers ask "is BETWEEN inclusive?", "what do `%` and `_` mean?" and "LIKE vs `=`?". Each has one rule to remember.

```sql
-- employees(name, dept, salary)
-- Asha Sales 52000 · Ben IT 61000 · Chen Sales 45000
-- Dana HR 48000    · Eli IT 70000

WHERE dept IN ('Sales', 'HR')           -- Asha, Chen, Dana
WHERE salary BETWEEN 48000 AND 61000    -- Asha, Ben, Dana
WHERE name LIKE '%a'                    -- Asha, Dana
WHERE name LIKE '_e%'                   -- Ben
```

**IN** keeps a row if its value matches **any** item in the list. It is a short way to write `dept = 'Sales' OR dept = 'HR'`.

**BETWEEN** is a range, and **both ends are included**. It means `salary >= 48000 AND salary <= 61000`. Ben earns exactly 61000 and Dana exactly 48000, and both pass. Put the smaller value first.

**LIKE** compares text with a pattern that can hold two **wildcards** (characters that stand for other characters):
- `%` matches any run of characters, even none. `'%a'` means "ends in a"; `'A%'` means "starts with A".
- `_` (underscore) matches exactly one character. `'_e%'` means "second letter is e".

**LIKE vs `=`.** The wildcards only mean something to LIKE. `=` compares the whole value exactly, so `name = 'A%'` looks for a person literally named "A%". Use `=` when you know the exact value and LIKE when you only know part of it. Whether LIKE ignores upper and lower case depends on the database; in PostgreSQL it does not, so `'a%'` does not match Asha.

Each one can be flipped with **NOT**: `NOT IN`, `NOT BETWEEN`, `NOT LIKE`.

> "IN matches any value in a list, BETWEEN is an inclusive range, so both ends count, and LIKE matches a pattern where `%` is any number of characters and `_` is exactly one. Wildcards only work with LIKE, not `=`."
