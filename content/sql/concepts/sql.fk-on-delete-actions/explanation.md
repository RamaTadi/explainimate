A foreign key stops orphans: child rows pointing at a parent that no longer exists. So what should happen when you delete a parent that still has children? The foreign key's **`ON DELETE` rule** decides.

Why care: "What does ON DELETE CASCADE do?" is a common question, and choosing the wrong rule either blocks legitimate deletes or silently wipes out data.

```sql
CREATE TABLE orders (
  id          INTEGER PRIMARY KEY,
  customer_id INTEGER REFERENCES customers (id) ON DELETE CASCADE,
  amount      NUMERIC(10,2)
);

DELETE FROM customers WHERE id = 1;   -- Asha, who has orders 101 and 103
```

**The three rules**, for that same `DELETE`:
- **`CASCADE`**: the children are deleted too. Asha goes, and orders 101 and 103 go with her. PostgreSQL still reports `DELETE 1`: it counts only the customers row you asked to delete.
- **`SET NULL`**: the children stay, but their `customer_id` becomes NULL, meaning "no customer". Orders 101 and 103 survive without an owner. The column must allow NULL.
- **`RESTRICT`**: the delete is **rejected** while any child points at Asha. Nothing changes. You must deal with her orders first.

If you write no rule at all, the default is `NO ACTION`, which in everyday use behaves like `RESTRICT`: the delete fails with `update or delete on table "customers" violates foreign key constraint`.

**Why it works this way.** Each rule is a different answer to one question: can this child make sense without its parent?
- **No, it is part of the parent.** The lines of an order mean nothing once the order is gone. Use `CASCADE`.
- **Yes, it should survive.** An order kept for the accounts, even after the customer's account is deleted. Use `SET NULL`.
- **Deleting the parent is probably a mistake.** Use `RESTRICT` or the default, so the database stops you.

**A caution about CASCADE.** It can travel: if orders cascade to order lines, deleting one customer silently removes their orders and every line of every order. The reported count shows none of it. Use it only where losing the children is truly what you want.

> ON DELETE decides what happens to child rows when their parent is deleted: CASCADE deletes them too, SET NULL keeps them with a NULL reference, and RESTRICT, like the default, blocks the delete. I choose by asking whether the child can exist without its parent.
