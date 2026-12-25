`SELECT` is how you read data. Every query that reads starts with two parts: **`FROM`** says which table to read, and **`SELECT`** says which columns you want back.

Why care: you will write `SELECT` more than any other SQL statement, and "what does `SELECT *` do, and why avoid it?" is a standard first question.

```sql
SELECT name, city
FROM customers;
```

| name | city   |
|------|--------|
| Asha | Pune   |
| Ben  | London |
| Chen | Pune   |
| Dana | Austin |

**What happens.** The database finds the table named in `FROM`, then keeps only the columns listed after `SELECT`, in the order you list them. `SELECT city, name` would put `city` first. The answer is a brand-new, temporary table called the **result** (or result set). It is sent back to you and then thrown away; the `customers` table itself is not changed at all.

Notice the order: you *write* `SELECT` first, but the database *starts* with `FROM`, because it must know which table it is reading before it can pick columns. Keeping that order in mind explains many later rules.

**`SELECT *`** means "every column, in the table's own order":

```sql
SELECT * FROM customers;   -- id, name, city
```

It is perfect for a quick look at a table you are exploring. In code that runs in an application, list the columns instead:

- `*` fetches columns you never use, which wastes time and network, especially with wide tables.
- If someone later adds a column, say `email`, every `SELECT *` silently returns it too, and code that expected three columns can break.
- A named column list shows the reader exactly what the code depends on.

**Columns can be calculated.** `SELECT id, amount * 2 FROM orders;` returns each order's id and double its amount. The calculated column gets a meaningless header such as `?column?`; the next lesson shows how `AS` gives it a proper name.

> "`FROM` picks the table and `SELECT` picks the columns, producing a new temporary result; the table is unchanged. `SELECT *` returns every column, fine for exploring, but in real code I name the columns so I fetch only what I need and the query doesn't change shape when columns are added."
