**Normalization** is the process of arranging tables so each fact is stored once, in a shape the database can check and search. It goes in steps called **normal forms**. **First normal form (1NF)** is the first rule: **every cell holds exactly one value**.

Why care: "what is 1NF?" is the usual first normalization question, and lists stuffed into a cell are a common real-world mess.

```sql
-- customers
-- id | name | phones
-- 1  | Asha | 555-0101, 555-0199
-- 2  | Ben  | 555-0102
```

Asha's `phones` cell holds a list. To the database it is just one piece of text, so this finds nobody:

```sql
SELECT name FROM customers WHERE phones = '555-0199';
-- (0 rows)
```

The database compares the whole text, `'555-0101, 555-0199'`, with `'555-0199'`, and they differ. You would need text matching, you cannot make each phone UNIQUE, and changing one number means editing a string.

**Repeating columns are no better.** Splitting the list into `phone1, phone2` columns is called a **repeating group**. A third phone needs a new column, most cells are NULL, and every search has to check every phone column.

**The fix: one row per value.** Move the phones into their own table, linked back to the customer:

```sql
CREATE TABLE customer_phones (
  customer_id INTEGER REFERENCES customers (id),
  phone       TEXT,
  PRIMARY KEY (customer_id, phone)
);
-- (1, 555-0101) (1, 555-0199) (2, 555-0102)

SELECT customer_id FROM customer_phones WHERE phone = '555-0199';
-- 1
```

Now each phone is a real value. It can be searched with `=`, made unique and checked by rules. A customer can have any number of phones without changing the table.

**The rules of 1NF:**
- each cell holds one value, never a list;
- no repeating groups of columns;
- each row can be identified by a key.

1NF is the foundation for the next normal forms, which remove the remaining redundancy.

> "First normal form means every cell holds one atomic value, with no lists and no repeating column groups like phone1, phone2, and each row has a key. A list becomes its own table with one row per value."
