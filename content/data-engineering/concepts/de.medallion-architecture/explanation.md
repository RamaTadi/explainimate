The **medallion architecture** organises a lakehouse into three layers of tables, named like medals: **bronze** (raw), **silver** (clean) and **gold** (ready for the business). Data only moves forward, getting cleaner and more useful at each step.

Why care: "What goes in bronze vs silver vs gold?" is a common interview question, and almost every modern data platform is laid out this way.

**Bronze: raw, as received.** Every record lands exactly as the source sent it: duplicates, amounts stored as text, values like `"N/A"`. Nothing is fixed, only stored, usually with the time it was loaded.

**Silver: cleaned and trustworthy.** A job reads bronze and builds clean tables:

```sql
CREATE TABLE silver.orders AS
SELECT DISTINCT id,
       CAST(amt AS DECIMAL(10, 2)) AS amount,
       UPPER(country) AS country
FROM bronze.orders
WHERE amt <> 'N/A';
```

Duplicates are removed, values get proper types, formats are standardised, and bad rows are set aside in a quarantine table for checking. Analysts and data scientists use silver when they need detailed, reliable rows.

**Gold: business-ready.** Gold tables are built from silver for one purpose, often aggregates:

```sql
SELECT country, COUNT(*) AS orders, SUM(amount) AS revenue
FROM silver.orders GROUP BY country;
-- IN | 2 | 42.50
```

Dashboards and reports read gold, so every team sees the same numbers.

**Why keep raw bronze?** Because rules change and bugs happen. Suppose you later learn that `"N/A"` meant a free order, worth 0. You fix the silver rule and **rebuild** silver and gold from bronze. You never ask the source again, which may have deleted that data long ago. Bronze is your replayable record of what really arrived, which also helps with audits and debugging.

**Judgment for interviews:** medallion is a naming convention, not a product feature. What matters is the contract for each layer: bronze is complete and unchanged, silver is clean, gold is shaped for its users.

> Bronze keeps raw data exactly as it arrived, silver holds cleaned, deduplicated, typed tables, and gold holds business-ready aggregates for dashboards. Keeping bronze lets you rebuild silver and gold whenever a rule changes or a bug is found.
