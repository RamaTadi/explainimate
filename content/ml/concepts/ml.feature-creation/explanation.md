**Feature engineering** means building new columns from the raw ones, so that the pattern a model needs is **easy to see**. The model only sees the numbers you hand it. Good features often help more than a fancier model.

Why care: "what is feature engineering, give examples" is a standard fresher question, and it is where most real-world accuracy comes from.

**Example.** Raw orders from an online shop:

```text
timestamp          price  qty  customer
2026-03-06 19:40   25.00  2    c1
2026-03-07 20:05   40.00  1    c1

new columns:  hour = 19, weekday = Fri       (date parts)
              total = price x qty = 50.00    (interaction)
              c1's average past spend         (aggregate)
```

**Three common kinds.**

**1. Date and time parts.** To a model, a raw timestamp is one big number that only ever grows. Orders that peak every evening make a wave over the days, and a model reading that single growing number cannot use the wave. Extract the **hour of day** and the **weekday**: now every evening lines up on the same value, and the peak is obvious.

**2. Interactions and ratios.** Combine columns into the quantity that actually matters. `total = price × quantity`. `price per square metre = price / size`. `debt / income` says more about risk than either number alone. Simple models, such as a straight-line model, cannot build these on their own.

**3. Aggregates.** Summarise related rows: a customer's average past spend, their number of orders in the last 30 days, or a rolling 7-day average of sales. These describe the history behind a row.

**The trap.** An aggregate must use **only data available at prediction time**. Compute a customer's average from orders strictly **before** the current one. If it includes the current order, or later ones, the feature secretly contains the answer. The model looks great in testing and fails in production. This mistake is called **data leakage**.

**How to choose.** Start from domain knowledge: what would a human expert look at? Add a feature, and keep it only if the validation score (the score on held-back data) improves.

> "Feature engineering turns raw columns into ones that expose the pattern: date parts like hour and weekday, interactions and ratios like price per square metre, and aggregates like a customer's past average. Aggregates must use only past data, or they leak."
