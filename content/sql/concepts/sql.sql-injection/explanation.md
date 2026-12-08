**SQL injection** is an attack where text typed by a user changes what a query **does**. It happens when an application builds SQL by gluing the user's text into a string.

Why care: "What is SQL injection and how do you prevent it?" is asked in almost every backend interview, and it is a classic code-review catch: the code looks correct and works in every normal test.

**The bug.** A search box asks for a customer name, and the app (Python here) builds the query as text:

```python
query = "SELECT * FROM customers WHERE name = '" + name + "'"
cur.execute(query)
```

Type `Asha` and the database receives `... WHERE name = 'Asha'`: one row. Now type `x' OR '1'='1`. The text the database receives is:

```sql
SELECT * FROM customers
WHERE name = 'x' OR '1'='1';
```

The user's quote **closed the string early**, and the rest, `OR '1'='1'`, became part of the SQL. Since `'1'='1'` is always true, every customer comes back. With other input the same trick can read other tables or change data. The root cause: the database receives one piece of text and **cannot tell** which part the programmer wrote and which part the user typed.

**The fix: a parameterized query.** Write the SQL with a **placeholder** and pass the value separately:

```python
cur.execute(
    "SELECT * FROM customers WHERE name = %s",
    (name,))
```

`%s` is the placeholder in Python's PostgreSQL drivers (PostgreSQL itself writes it as `$1`). The driver sends the query and the value apart, so the value is only ever **data**. The database looks for a customer literally named `x' OR '1'='1`, finds none, and returns 0 rows. Quotes in names such as `O'Brien` also just work.

What experienced reviewers also check:
- **Never** build SQL with `+`, f-strings or format calls on user input. Escaping quotes by hand is easy to get wrong.
- Table and column names cannot be placeholders. If a user picks a sort column, check it against a fixed list of allowed names.
- Give the application's database user only the rights it needs, so a mistake cannot drop a table.

> SQL injection is when user input is glued into a SQL string, so a quote in it can end the string and add the attacker's own SQL. I prevent it with parameterized queries, which send the value separately so it is only data, plus allow-lists for identifiers and a least-privilege database user.
