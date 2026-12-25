The partition column decides which queries get faster. A good one passes two tests: queries **filter on it**, and its **cardinality** (the number of distinct values it has) is in the middle.

Why care: "What makes a good partition column?" and "Why is partitioning by `user_id` a bad idea?" are classic interview questions, and a bad key is expensive to undo.

**The example.** A `sales` table gets 100,000,000 rows a year. Most queries ask for the last 7 days. Three candidates (illustrative numbers):

| key | values | rows per folder | a 7-day query reads |
|---|---|---|---|
| `status` | 3 | about 33,000,000 | all 3 folders |
| `dt` (sale date) | 365 | about 274,000 | 7 of 365, about 2% |
| `user_id` | 2,000,000 | about 50 | all 2,000,000 folders |

**Too few values: `status`.** Three giant folders. A date filter cannot skip any of them, so nothing is gained. Its values also change: a refunded sale would have to move folders.

**Too many values: `user_id`.** Two million folders, each holding one tiny file of about 50 rows. Listing folders and opening files has a fixed cost per file, so the engine spends more time on that than on reading data. This is the **small files problem**. And a 7-day query still opens every folder, because it does not filter on `user_id`.

**Just right: `dt`.** Queries filter on it, so pruning works, and each day holds a healthy amount of data in a few large files.

**The two rules.**

- **Filter**: partition by a column most queries put in `WHERE`.
- **Cardinality**: enough values to skip most data, few enough that each folder still holds large files.

**Adjust the grain to the size.** If a table gets only 1,000,000 rows a year, a day holds about 2,700 rows: partition by month instead, or not at all. If a day is huge, add a second low-cardinality column, such as `dt` then `region`.

> I partition by a column most queries filter on, with moderate cardinality, usually the date. Low-cardinality keys like status prune nothing; high-cardinality keys like user_id create millions of tiny files and slow every query. I size the grain so each partition holds large files.
