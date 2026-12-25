Lambda scales automatically, but not without limits. Three settings shape every function: how long one run may take, how much memory it gets, and how many runs can happen at once.

**Per run: timeout and memory**
- **Timeout**: a run is stopped when it exceeds its timeout, which can be set up to **15 minutes**. Longer jobs belong on containers or in a workflow of shorter steps.
- **Memory**: from 128 MB up to about 10 GB. Lambda gives CPU power **in proportion to memory**, so raising memory can make a CPU-heavy function faster.

**Across runs: concurrency**
**Concurrency** is the number of runs in progress at the same moment. Each one needs its own execution environment. Estimate it as:

```text
concurrency = requests per second × seconds per request
200 requests/s × 0.5 s = 100 runs at once
```

All functions in one account and Region share a single concurrency limit, 1,000 by default (you can ask AWS to raise it). When every slot is busy, extra requests are **throttled**: a synchronous caller gets a `429 Too Many Requests` error, and asynchronous events are retried by Lambda for a while.

**The noisy-neighbour problem.** Because the pool is shared, one busy function, such as a nightly report job, can take every slot and make your checkout API fail.

**Two controls**
- **Reserved concurrency** sets aside a number of slots for one function. It **guarantees** the function can always run that many, and it also **caps** the function at that many. Capping is useful to protect a database that can only take so many connections. It is free.
- **Provisioned concurrency** keeps a number of environments **initialised in advance**, so those requests skip the cold start. You pay for it even when no requests arrive.

Rule of thumb: reserve for isolation and protection; provision for latency.

> Concurrency is runs in flight at once, roughly requests per second times duration. All functions in a Region share one limit, and excess requests are throttled with 429. Reserved concurrency guarantees and caps one function's share for free; provisioned concurrency keeps environments warm to avoid cold starts, for a fee. Runs time out after at most 15 minutes.
