**Problem.** Find the customers who bought every product on the current product list.

`products`: Pen, Book, Lamp

`purchases`:

| customer | product |
|---|---|
| Ana | Pen |
| Ana | Book |
| Ana | Lamp |
| Ben | Pen |
| Ben | Book |
| Ben | Mug |
| Cara | Pen |
| Cara | Pen |

Mug is an old product that is no longer on the list. Expected output: `Ana`.

**Solution**

```sql
SELECT p.customer
FROM purchases AS p
JOIN products AS pr ON pr.product = p.product
GROUP BY p.customer
HAVING COUNT(DISTINCT p.product) =
  (SELECT COUNT(*) FROM products);
```

**The idea.** A customer bought everything if they have as many *different* products as the list has.

1. The `JOIN` keeps only purchases of products on the list.
2. `GROUP BY` makes one group per customer, and `COUNT(DISTINCT ...)` counts different products: Ana 3, Ben 2, Cara 1. Buying a Pen twice counts once.
3. The query in brackets counts the list: 3. `HAVING` filters groups, so only Ana stays.

**Trap: leaving out the join.** Without it, Ben's Mug counts too. Pen, Book and Mug make 3 different products, so Ben would pass without ever buying a Lamp. You can skip the join only if every purchased product is sure to be on the list.

**Listed in public interview-prep sources:** Microsoft; data engineer, data scientist, data analyst roles. Sources: [builtin.com](https://builtin.com/data-science/sql-interview-questions), [aced.io](https://www.aced.io/blog/top-sql-data-engineering-interview-questions).

> I keep purchases of listed products, count the distinct ones per customer, and compare that count with the size of the product list.
