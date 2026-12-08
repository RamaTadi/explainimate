In a warehouse, every dimension row gets its own **surrogate key**: a meaningless integer that the warehouse assigns, such as `customer_key = 1001`. The id from the source system is still stored, but as an ordinary column. Fact rows point at the surrogate key, never at the source id.

Why care: "why use surrogate keys in a warehouse?" is a common interview question, and the answer shows you understand where warehouse data comes from.

**Problem 1: sources disagree.** The shop's customer 1 is Asha. An old store system the company bought also has a customer 1: Priya. If the warehouse used the source id as the key, two different people would share it. With surrogate keys, each gets her own:

```sql
-- dim_customer
-- customer_key | source    | source_id | name  | city
--         1001 | shop      |         1 | Asha  | Pune
--         1005 | old store |         1 | Priya | Delhi
--         1006 | shop      |         1 | Asha  | Mumbai
```

**Problem 2: history.** Asha moves from Pune to Mumbai. A warehouse often keeps both versions, so old sales still count for the city she lived in then. Now shop customer 1 has two rows. The source id is no longer unique, so it cannot be the primary key. The surrogate key is: 1001 is "Asha in Pune", 1006 is "Asha in Mumbai". (How and when to keep history is the topic of slowly changing dimensions.)

**Facts store the surrogate key.** When the load pipeline adds a sale, it looks up the current row for that source customer and stores its key. Asha's January sale got 1001; her March sale got 1006. So history stays correct:

```sql
SELECT c.city, SUM(f.amount) AS revenue
FROM fact_sales AS f
JOIN dim_customer AS c ON c.customer_key = f.customer_key
WHERE c.source = 'shop' AND c.source_id = 1
GROUP BY c.city;
-- Pune 30.00 | Mumbai 15.00
```

**Other gains.** Source systems sometimes change or reuse ids; the warehouse keys never change. Small integers keep the huge fact table compact and make joins fast.

**Keep the source id.** It is how the pipeline finds the right row and how people trace a row back to its source.

> The warehouse assigns its own meaningless key to each dimension row and keeps the source id as a column. Facts store that key, so clashing ids across sources, changed ids and multiple history versions of one customer never break the link.
