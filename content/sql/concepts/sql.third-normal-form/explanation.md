A table is in **third normal form (3NF)** when every column that is not part of the key depends on the key, and on **nothing but the key**.

Why care: a column that depends on another ordinary column repeats one fact in many rows, and repeated facts drift apart.

First, one word. Column A **decides** column B when knowing A tells you exactly one B. Database books call this a **dependency** and write it `A → B`. The **key** is the column that identifies a row, here `id`.

```sql
-- customers (not in 3NF)
-- id | name | zip    | city
--  1 | Asha | 411001 | Pune
--  3 | Chen | 411001 | Pune
```

`id` decides `name` and `zip`. But `city` is not really a fact about the customer. It is a fact about the **zip**: 411001 is always Pune. So the chain is `id → zip → city`. When the key decides a column only through another column, that is a **transitive dependency**, and 3NF forbids it.

**What goes wrong.** "411001 is Pune" is stored once per customer. Nothing stops a new row saying `411001 | Mumbai`; the database accepts it, and the table now contradicts itself.

**The fix: pull the dependency out.**

```sql
-- customers(id, name, zip)   zips(zip, city)
--  1 | Asha | 411001          411001 | Pune
--  3 | Chen | 411001          78701  | Austin
```

Now "411001 is Pune" lives in exactly one row. `zip` is the key of `zips`, so a second, different city for 411001 is rejected. A join on `zip` brings the city back when a query needs it.

**BCNF** (Boyce-Codd normal form) is a slightly stricter 3NF: **every column that decides another must itself be a key**. 3NF only checks columns outside the key, so a gap remains when an ordinary column decides part of the key. Example: `lessons(student, course, tutor)` with key `(student, course)`, where each tutor teaches one course. `tutor → course`, but `tutor` is not a key, so "Ravi teaches SQL" repeats for every student he tutors. Split out `tutors(tutor, course)`. Most 3NF tables already meet BCNF.

> 3NF means every non-key column depends on the key, the whole key and nothing but the key, so no column is decided by another non-key column, like city by zip. BCNF goes further: every column that decides another must be a key.
