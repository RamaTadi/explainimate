**Adaptive query execution (AQE)** lets Spark **change its plan while the query is running**, using real numbers instead of guesses.

Why care: AQE quietly fixes three common performance problems, and senior interviews ask what it changes and when it cannot help.

**The problem it solves.** The Catalyst optimizer plans the whole query **before** it runs, from **estimates** such as file sizes. It cannot know how many rows a filter will keep. Suppose `users` is a 5 GB file filtered to one small country. Catalyst sees "5 GB", picks a **sort-merge join** (shuffle and sort both sides), and the filtered table turns out to be 4 MB (numbers illustrative).

**How AQE works.** Spark runs the query **stage by stage**. A stage ends at a **shuffle**, where rows are written out to be regrouped. When a shuffle stage finishes, Spark knows the **exact size of every shuffle partition** (chunk of rows). AQE uses those real statistics to re-plan the stages that have not run yet.

**What it can change.**
1. **Switch the join strategy.** The filtered side is really 4 MB, so the sort-merge join becomes a **broadcast join**: the small table is copied to every executor, the sort is skipped, and the big side's shuffle output is read locally.
2. **Coalesce shuffle partitions.** A shuffle produces 200 partitions by default. If most are tiny, AQE **merges** neighbours into fewer, reasonably sized ones, so there are fewer tiny tasks.
3. **Split skewed partitions.** If one join partition is far bigger than the median, AQE **splits** it into several pieces and joins each with a copy of the matching partition from the other side, so no single task straggles.

**When it cannot help.**
- It re-plans only **at shuffle boundaries**. A job with no shuffle, or the first file scan, gets no runtime changes.
- Its skew handling targets **joins**. A badly skewed `groupBy` may still need manual fixes like salting.

It is **on by default** today. In `explain()` the plan is wrapped in `AdaptiveSparkPlan isFinalPlan=false`: the plan shown is the starting plan, and the final one appears in the Spark UI after the run.

> AQE re-optimizes a Spark query at runtime: after each shuffle stage it uses the real partition sizes to switch sort-merge joins to broadcast joins, coalesce tiny shuffle partitions, and split skewed join partitions. It only acts at shuffle boundaries.
