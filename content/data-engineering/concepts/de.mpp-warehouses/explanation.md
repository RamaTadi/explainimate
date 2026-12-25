An **MPP** (massively parallel processing) warehouse runs one query on many machines at once. Each machine scans only its own slice of the table, and a leader combines their small answers.

Why care: it is how warehouses answer questions over billions of rows in seconds, and "what is an MPP database?" is a common interview question.

**The parts.**

- **Workers**: many machines, each with its own processors and its own **slice** of every table. Nine sales rows over three workers means three rows each.
- **Leader** (or coordinator): the machine that receives your query, plans it and merges the results.

**One query, step by step.**

```sql
SELECT region, SUM(amount) FROM sales GROUP BY region;
-- N 70 | S 50
```

1. The leader turns the SQL into a **plan** and sends it to every worker.
2. Every worker scans its own slice **at the same time** and computes a **partial result**: worker 1 finds N = 30, S = 5; worker 2 finds N = 5, S = 25; worker 3 finds N = 35, S = 20.
3. Workers send these few numbers, not their rows, to the leader.
4. The leader merges them: N = 30 + 5 + 35 = 70, S = 5 + 25 + 20 = 50.

Three workers each read a third of the rows, so the scan takes about a third of the time. A bigger table just needs more workers.

**The catch: the slowest worker decides.** The leader can only answer when **every** worker has finished. If rows are spread unevenly, called **skew**, one worker holding most of the rows works while the others sit idle. So MPP tables are designed to spread rows evenly, usually by a **distribution key**: a column whose value decides which worker stores each row.

The same idea helps joins. If two tables are distributed on the column they are joined on, matching rows already sit on the same worker. Otherwise rows must first be sent across the network, which is the slow part of many queries.

> An MPP warehouse spreads each table across many workers. A leader plans the query, every worker processes its own slice in parallel and returns a partial result, and the leader merges them. The query is as fast as the slowest worker, so even data distribution matters.
