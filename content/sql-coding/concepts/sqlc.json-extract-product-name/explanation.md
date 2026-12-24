**Problem.** The `details` column stores **JSON** (JavaScript Object Notation): text made of names, called *keys*, and their values. Return the product name of each order.

| id | details |
|---|---|
| 1 | `{"qty": 1, "product": {"name": "Desk lamp"}}` |
| 2 | `{"qty": 4, "product": {"name": "Mug"}}` |
| 3 | `{"note": "gift card"}` |

Expected output:

| id | product_name |
|---|---|
| 1 | Desk lamp |
| 2 | Mug |
| 3 | NULL |

**Solution**

```sql
SELECT id,
  details -> 'product' ->> 'name' AS product_name
FROM orders
ORDER BY id;
```

**The idea.** The name is two levels deep, so we follow two keys.

- `->` follows a key and returns **JSON**. `details -> 'product'` gives `{"name": "Mug"}`.
- `->>` follows a key and returns **plain text**. `->> 'name'` gives `Mug`.

So use `->` for every step on the way and `->>` for the last one.

Order 3 has no `product` key. The path then gives NULL ("no value") instead of an error. To hide such orders, add `WHERE details -> 'product' ->> 'name' IS NOT NULL`.

These arrows are PostgreSQL. Other databases use a function with a path, such as `JSON_VALUE(details, '$.product.name')`.

**Trap: `->` for the last key.** `details -> 'product' -> 'name'` returns the JSON value `"Mug"`, with quotes. It looks almost right, but a filter such as `... = 'Mug'` fails with an "invalid input syntax for type json" error, because `Mug` without quotes is not JSON. Text comparisons and joins need `->>`.

> I use the single arrow to step into the nested object and the double arrow to read the last key as text, and I expect NULL when a key is missing.
