A **schema** is the agreed shape of the data: which columns exist and what type each one holds. The question here is simply **when** that shape is checked: when the data is stored, or when someone reads it.

Why care: this one choice separates a data warehouse (checked on write) from a data lake (checked on read), and interviewers ask about it early.

**Schema-on-write** checks every row as it is stored. A database table works this way:

```sql
CREATE TABLE orders (id INT, amount DECIMAL(10, 2));
INSERT INTO orders VALUES (3, 'abc');
-- rejected: 'abc' is not a number, nothing is stored
```

The bad row is stopped at the door. Everything inside the table is guaranteed to fit the schema, so every reader can trust it.

**Schema-on-read** stores the data exactly as it arrived, with no check. The schema is applied later, by the code that reads it:

```python
import json
rows = [json.loads(line) for line in open("orders.jsonl")]   # loads fine
total = sum(float(r["amount"]) for r in rows)
# ValueError: could not convert string to float: 'abc'
```

Saving the file never complained. The problem appears only when a reader tries to treat `amount` as a number.

**Why each exists.** Checking on write costs effort up front: you must design the schema before loading, and a bad row blocks or delays the load. In return, reads are simple and trusted. Checking on read makes loading fast and flexible: you can keep any data, even data whose shape you don't know yet, and decide later how to read it. The price is that every reader must interpret the data, and errors surface late, possibly in someone's dashboard.

**Rule of thumb:** check on write where many people need trusted, ready-to-query tables (a warehouse). Check on read where you want to keep raw data cheaply and decide later (a data lake). Many teams do both: land raw data schema-on-read, then clean it into schema-on-write tables.

> Schema-on-write validates data against a fixed schema when it is stored, so bad data is rejected early and reads are trusted. Schema-on-read stores raw data and applies the schema when it is queried: flexible and fast to load, but errors appear at read time.
