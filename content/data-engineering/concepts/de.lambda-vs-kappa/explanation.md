Teams often want numbers that are both **fresh**, seconds old, and **correct** over all history. Lambda and Kappa are two architectures for getting both.

Why care: "Lambda vs Kappa?" is a classic design question, and the trade-off is how many copies of your logic you maintain.

**Lambda: two paths, merged.** Every event is stored in a **master dataset**, an append-only store of all raw events, and also flows into two layers:

- The **batch layer** periodically, say nightly, recomputes results from all history. Slow, but accurate and easy to rerun.
- The **speed layer** is a stream job that covers only the events since the last batch run. Fast but possibly approximate; the next batch run replaces its results.
- The **serving layer** answers queries by merging the two views.

Example (illustrative): the batch view says 1,000 orders up to midnight, the speed view has counted 37 since midnight, so a query for today's running total reads 1,037.

The cost: the same business logic is written **twice**, once for the batch engine and once for the stream engine. The two copies must agree, and every change must be made and tested in both.

**Kappa: one path, replay instead of batch.** Everything is a stream. Events go into a **replayable log**, such as a Kafka topic with long retention, and a single stream job computes the results. There is no separate batch layer. To fix a bug or change the logic:

1. start version 2 of the job reading the log **from the beginning** into a new output table;
2. when it has caught up with the present, switch readers to the new table;
3. stop version 1.

One codebase. The price: the log must keep enough history, replaying a lot of it takes time, and some heavy analyses over years of data are still easier as batch jobs.

**Choosing.** Kappa is the usual choice today when one stream engine can express all the logic and history fits in the log. Lambda still appears where a large batch system exists and a fast view is added on top.

> Lambda runs a batch layer for accurate history and a speed layer for recent events, merged at query time, at the cost of two codebases. Kappa keeps one streaming path over a replayable log, and reprocesses by replaying the log through a new job version.
