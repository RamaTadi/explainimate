**Spark** and **Hadoop MapReduce** both process big data by splitting it across many machines. The main difference is what happens **between steps**: MapReduce writes every step's output to disk, Spark keeps it in memory.

Why care: "Why is Spark faster than MapReduce?" is one of the most common fresher interview questions. "It uses memory" is only half an answer; interviewers want to hear *which* disk trips disappear.

**The example.** A pipeline with three steps: clean the sales, join them to customers, total per city.

**MapReduce.** Each job has exactly one map phase and one reduce phase. Three steps therefore become a **chain of jobs**. Job 1 writes its full output to HDFS (the cluster's file system, which keeps several copies of every block on different machines). Job 2 reads it back from disk, works, and writes again. Every hand-off costs a full write, copies over the network and a full read.

**Spark.** Spark sees the whole program before it runs and plans it as **one job**: a graph of steps. Rows flow from clean to join to aggregate **in memory**. It reads the input once and writes the final result once. It still writes some files to local disk when rows must be regrouped across machines (a **shuffle**), but never the full, copied output of every step.

**Where the gap is biggest: repeated passes.** A machine learning algorithm may scan the same data ten times. MapReduce reads it from disk ten times. Spark can **cache** it, which means keep it in memory after the first read, so later passes are fast.

**Other differences.**
- **API**: MapReduce makes you write map and reduce functions by hand. Spark offers DataFrames, SQL, joins and grouping.
- **One engine**: Spark also runs SQL, streaming and machine learning.
- **Recovery**: MapReduce restarts a failed task from the copies on disk. Spark keeps the **recipe** (lineage) that built each piece of data and recomputes only what was lost.

**Not magic.** If data does not fit in memory, Spark spills to disk and slows down. A simple one-pass job gains less.

> MapReduce runs a multi-step pipeline as a chain of jobs that each write their full output to replicated disk for the next job to read back. Spark plans the whole chain as one job and passes data in memory, so multi-step and iterative jobs are much faster, with a far richer API.
