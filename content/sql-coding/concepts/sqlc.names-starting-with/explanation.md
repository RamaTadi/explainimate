**Problem.** Return the names that start with a capital `A`, and also the names whose **second** letter is a small `a`.

| name |
|---|
| Anita |
| Ravi |
| Bhanu |
| amit |
| Sara |

Expected output: Anita, Ravi, Sara.

**Solution**

```sql
SELECT name
FROM people
WHERE name LIKE 'A%'
   OR name LIKE '_a%';
```

**The idea.** `LIKE` compares text with a pattern. Two characters in the pattern are **wildcards**, which stand for other characters:

- `%` stands for any number of characters, even none.
- `_` (underscore) stands for **exactly one** character.

So `'A%'` means "an A, then anything". `'_a%'` means "one character, then an a, then anything". `OR` keeps a name if either pattern fits.

Bhanu is dropped: the name has an a, but in third place, and one underscore skips only one letter. For an a *anywhere*, the pattern would be `'%a%'`.

**Trap: small and capital letters.** In PostgreSQL, `LIKE` treats `a` and `A` as different, so amit is dropped. Some other databases ignore the difference by default. If it should not matter, make it explicit by turning the name into small letters first:

```sql
WHERE LOWER(name) LIKE 'a%'
   OR LOWER(name) LIKE '_a%'
```

Now amit is returned as well.

**Listed in public interview-prep sources:** data engineer, data scientist, data analyst roles. Sources: [internshala.com](https://internshala.com/blog/sql-coding-interview-questions/), [dataquest.io](https://www.dataquest.io/blog/sql-interview-questions/), [interviewbit.com](https://www.interviewbit.com/sql-interview-questions/).

> Percent matches any number of characters and underscore exactly one, so 'A%' is starts with A and '_a%' is a in second place; I check whether case matters.
