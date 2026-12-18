A **late-arriving dimension** happens when a fact arrives before its dimension row. A sale for customer 205 lands today, but the customer feed will only deliver customer 205 tomorrow.

Why care: "How do you load a fact whose dimension row has not arrived yet?" is a senior modelling question. The wrong answer silently loses revenue.

**The problem.** Loading a fact means looking up the dimension's **surrogate key** (the warehouse-made id) from the source's **natural key** (`customer_id` 205). The lookup finds nothing. Two tempting answers are both wrong:
- **Drop the sale**: today's revenue is short by its amount.
- **Store a NULL key**: reports that inner join to the dimension silently drop the row, with the same result.

**Fix 1: the Unknown member.** Every dimension gets one special row, often key `-1`, named "Unknown". The fact loads now, pointing at it, and **keeps its natural key** so it can be fixed later:

```
fact_sales:   sale s9 · customer_id 205 · customer_key -1 · amount 40
```

Totals are right at once; the 40 shows under an "Unknown" customer. When customer 205 arrives and gets key 12, a fix-up job **re-keys** the waiting facts:

```sql
UPDATE fact_sales f
SET customer_key = d.customer_key
FROM dim_customer d
WHERE f.customer_key = -1
  AND d.customer_id = f.customer_id
  AND f.sale_date >= d.valid_from AND f.sale_date < d.valid_to;
```

The date condition picks the dimension **version** that was valid on the sale date, because a Type 2 dimension can hold several versions per customer.

**Fix 2: the inferred member.** At fact-load time, insert a placeholder dimension row for customer 205 with its natural key and "Unknown" attributes. It gets a real key, 12, and the fact uses 12 straight away. When the real data arrives, **fill in the placeholder in place**. It was never a real version, so there is no history to keep, and the facts need no update.

**Choosing.** The Unknown member is simple but needs a re-key job. The inferred member avoids touching facts but needs the dimension load to recognise and complete placeholders. Either way, track how many facts are waiting: a growing count means a broken feed.

> Load the fact anyway: point it at an Unknown member row (key -1) and keep its natural key, then re-key it to the version valid on the fact's date when the row arrives. Or insert an inferred placeholder row and fill it in later.
