A **data lake** and a **data warehouse** are both places to keep data for analysis, but they keep it in different states. The lake keeps data **raw**, as files of any format. The warehouse keeps data **cleaned and modelled** into tables.

Why care: "Data lake vs data warehouse: when would you use each?" is one of the most common data engineering interview questions. A good answer names the trade-off and says that most companies use both.

**Same data, two homes.** Say three kinds of data arrive: order events as JSON, customer-support chats as text, and product photos.

- The **lake** takes all three as they are. Nothing is checked on the way in (**schema-on-read**). Storing it is cheap.
- The **warehouse** takes only what fits tables. Orders are cleaned and modelled into `orders` and `customers` tables, checked on the way in (**schema-on-write**). Chats and photos don't fit rows, so they are left out.

**Two questions show the difference.**

*"What was revenue per city last month?"* This needs clean, agreed numbers, fast, every day. The warehouse answers it with one SQL query against trusted tables.

```sql
SELECT city, SUM(amount) FROM orders
JOIN customers USING (customer_id)
GROUP BY city;
```

*"Can we train a model to spot complaints in support chats?"* The warehouse never stored the chats. The lake kept the raw text, so the data scientist reads it from there.

**The trade-off in one view.**

| | data lake | data warehouse |
|---|---|---|
| holds | raw files, any format | cleaned, modelled tables |
| schema | applied when read | enforced when written |
| best for | exploration, machine learning | reports, dashboards |
| cost | cheap storage | more, but fast queries |
| risk | becomes a swamp | slow to add new data |

**Both, in practice.** Raw data lands in the lake first. Pipelines clean the useful, structured part and load it into the warehouse. The **lakehouse** is a newer design that tries to get both from one copy of the data.

> A lake stores raw data of any format cheaply, schema applied on read: good for exploration, machine learning and reprocessing. A warehouse stores cleaned, modelled tables, schema on write: good for fast, trusted reporting. Most companies land data in the lake and load the cleaned part into the warehouse.
