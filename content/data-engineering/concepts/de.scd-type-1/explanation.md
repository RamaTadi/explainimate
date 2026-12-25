**SCD Type 1** is the simplest way to handle a changing dimension attribute: when the value changes, **overwrite** it. The table keeps one row per customer, always with the current value.

Why care: it is the default behaviour of most simple loads, and the interview question is not "what is it?" but "**what do you lose?**"

**The example.** Asha (`customer_id` 1) lives in Pune. Two of her sales, 30.00 in January and 8.00 in February, are in the fact table. A report of revenue by city says Pune 38.00. On 1 March she moves to Mumbai. A Type 1 load simply updates her row:

```sql
UPDATE dim_customer
SET city = 'Mumbai'
WHERE customer_id = 1;
-- dim_customer: 1 Asha Mumbai   (Pune is gone)
```

In a pipeline this is usually a MERGE that updates matched rows, so a Type 1 dimension is just an upsert on the natural key.

**What you lose.** The fact rows point at the customer, not at a city. Reports find the city by joining to `dim_customer`, which now says Mumbai. So rerun the same report and her January and February sales show up under **Mumbai 38.00**, and Pune drops to 0. Nobody changed a sale; the past was rewritten through the dimension. And nothing anywhere still records that she lived in Pune.

**When Type 1 is the right choice.**
- **Corrections**: the city was typed as "Puen". You *want* every old sale to show "Pune".
- **Attributes nobody analyses over time**: a phone number or an email address.
- When the business only ever asks about the current state.

**When it is wrong.** If anyone will ask "how much did we sell in Pune last quarter?", Type 1 gives a wrong answer with no warning. Use Type 2 (add a new dated row) or Type 3 (keep the previous value in a column) for those attributes. The choice is made per attribute, not per table.

**Why teams still like it.** One row per key, no dates to manage, simple joins, small tables.

> SCD Type 1 overwrites the changed attribute in place, so the dimension always shows the current value. It is simple, but history is lost: old facts are reported under the new value. Use it for corrections and attributes nobody tracks over time.
