"Is this data good?" is too vague to answer. **Data quality** means the data is fit for what it will be used for, and teams split it into a few **dimensions**, separate questions that can each be measured.

Why care: "What are the dimensions of data quality?" is a standard question; a strong answer gives an example and a check for each.

Take a small orders table:

| order_id | customer | country | amount |
|---|---|---|---|
| 101 | asha | IN | 40 |
| 102 | NULL | IN | 25 |
| 103 | ravi | India | 60 |
| 104 | mei | IN | 400 |
| 101 | asha | IN | 40 |

**Completeness: is anything missing?** Order 102 has no customer. Missing can also mean whole rows: a day of orders that never arrived. Check: the share of nulls in required columns, and the row count against what you expect.

**Uniqueness: does each real thing appear once?** Order 101 appears twice, so revenue is counted twice. Check: count duplicate `order_id`s.

**Consistency: is the same fact written the same way everywhere?** Country is `IN` in most rows but `India` in one, so a group-by splits one country in two. Consistency also means two systems agree: the warehouse total should match the billing system's total. Check: values against an allowed list, and totals compared across systems.

**Accuracy: do the values match reality?** The table says order 104 cost 400, but the payment system recorded 40. Nothing in the table looks wrong, so accuracy is the hardest dimension: you need a trusted source to compare against. A range check like "amount between 0 and 10,000" catches only impossible values, not wrong-but-plausible ones.

**Timeliness: is it fresh enough when needed?** The dashboard expects yesterday's orders by 06:00, but the table was last loaded three days ago. Perfect rows, useless today. Check: time since the last successful load.

**Measure, don't eyeball.** Each dimension becomes a number with a threshold agreed with the data's users, like "under 1% null customers" or "loaded by 06:00", checked automatically in the pipeline.

> Data quality is fitness for use, measured on five dimensions: completeness, uniqueness, consistency, accuracy and timeliness. For each I name a concrete defect and a check with a threshold, like null rate, duplicate keys, allowed values, comparison with a trusted source and time since last load.
