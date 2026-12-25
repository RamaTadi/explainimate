**Casting** means converting a value from one data type to another, for example from text to a number. You write it as `CAST(value AS type)`; PostgreSQL also accepts the short form `value::type`.

Why care: the type of a value decides what an operation does. "Why does 5/2 return 2?" and "why is comparing a string with a number slow or wrong?" are both casting questions.

```sql
SELECT 5 / 2;                     -- 2   (both whole numbers)
SELECT CAST(5 AS NUMERIC) / 2;    -- 2.5000000000000000
SELECT CAST('42' AS INTEGER) + 1; -- 43
SELECT CAST('abc' AS INTEGER);
-- ERROR: invalid input syntax for type integer: "abc"
```

`5 / 2` divides two integers, so the answer is an integer and the .5 is dropped. Casting one side to `NUMERIC` (an exact decimal type) makes it a decimal division. A cast from text succeeds only if the text really looks like the target type.

**Casting can lose information.** `CAST('07001' AS INTEGER)` gives `7001`: the leading zero is gone. That is why codes such as zip codes and phone numbers are stored as text, even though they are made of digits.

**Implicit conversion** is a cast the database does for you, without being asked. PostgreSQL does it only when nothing can be lost: in `1 + 2.5` the integer 1 is quietly widened to a decimal and the answer is `3.5`. For risky mixes it refuses instead of guessing:

```sql
SELECT * FROM customers WHERE zip = 78701;  -- zip is TEXT
-- ERROR: operator does not exist: text = integer
```

Some other databases convert silently here and carry on, which hides the problem.

**Cast the value, not the column.** The tempting fix, `WHERE CAST(zip AS INTEGER) = 78701`, converts **every row's zip** before comparing. That fails as soon as one row holds `'E1 6AN'`. Even when it works, an **index** on `zip` (a sorted lookup structure that finds rows fast, covered in its own lesson) holds the original text values, not the converted numbers, so the database cannot use it and reads the whole table. Write the value in the column's type instead: `WHERE zip = '78701'`.

> CAST converts a value to another type; 5/2 is 2 because both sides are integers, and casting one to NUMERIC gives 2.5. Implicit conversion only happens when it is safe. Cast the constant, not the column, or WHERE can fail and indexes go unused.
