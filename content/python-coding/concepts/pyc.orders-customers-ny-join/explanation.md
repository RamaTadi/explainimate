**Problem.** Return the orders placed by customers who live in New York. The city is only in `customers`, so the two tables must be connected.

**orders**

| order_id | customer_id | amount |
|---|---|---|
| 101 | 1 | 50 |
| 102 | 2 | 20 |
| 103 | 1 | 70 |
| 104 | 3 | 40 |
| 105 | 4 | 90 |

**customers**

| customer_id | name | city |
|---|---|---|
| 1 | Ana | New York |
| 2 | Ben | Boston |
| 3 | Cara | New York |
| 4 | Dev | Chicago |

Both are pandas **DataFrames**, tables with named columns.

```python
ny = customers[customers["city"] == "New York"]
result = orders.merge(ny, on="customer_id")

print(result[["order_id", "name", "amount"]]
      .to_string(index=False))
```

```text
 order_id name  amount
      101  Ana      50
      103  Ana      70
      104 Cara      40
```

**The idea.** First keep only the New York customers. Then `merge` connects each order to the customer with the same `customer_id`. This is a **join**.

By default `merge` does an **inner join**: an order with no match in `ny` is left out. So the merge does the filtering of the orders for us.

**Trap: a customer listed twice.** If Ana appears twice in `customers`, each of Ana’s orders matches two rows and comes out twice. Any total is then too high. `orders.merge(ny, on="customer_id", validate="many_to_one")` stops with an error if a customer is repeated.

**Alternative.** If you need only columns from `orders`, skip the merge: `orders[orders["customer_id"].isin(ny["customer_id"])]`. It never repeats an order.

**Listed in public interview-prep sources:** Swiggy; data scientist, data analyst roles. Sources: [mano3-1.github.io](https://mano3-1.github.io/blog/Interview-Archives-Swiggy).

> "I filter customers to New York, then inner-merge orders on customer_id. I check that customer_id is unique in customers, because a duplicate would multiply the orders."
