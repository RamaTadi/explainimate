**Separating storage and compute** means the data lives in one shared place, while the machines that run queries are separate and can be started, resized or stopped on their own.

Why care: it is the main reason cloud warehouses feel elastic, and "what does separating storage and compute mean?" is a common interview question.

**Two words first.** **Storage** is where the data sits: disks or object storage (cheap cloud file storage addressed by key). **Compute** is the processors and memory that read the data and run your query. A group of compute machines working together is a **cluster**.

**The old way: coupled.** In a classic database cluster, every machine has its own CPU and its own disk holding a slice of the data. Storage and compute come as one bundle.

- Need four times the query power for month-end reports? You add machines, and the data must be copied and rebalanced onto their disks. That takes hours.
- Need room for more data but no extra power? You still buy whole machines.
- At night, idle machines still cost money, because switching them off would take the data offline.

**The new way: separated.** All data sits once in shared object storage. Clusters read it over the network:

```text
month-end:  start an extra-large cluster -> runs report -> shut it down
no data copied; storage untouched
```

- A bigger cluster starts in seconds, because nothing has to move.
- Several clusters can read the **same data at once**: one loads new data, another serves dashboards, and neither slows the other.
- When nobody is querying, compute stops and you pay **only for storage**.

So each side scales, and is billed, on its own.

**The trade-off.** Reading from object storage over the network is slower than reading a local disk. Engines soften this by keeping a **local cache**: copies of recently used files on the compute machines' own disks, so repeated queries stay fast. Storage remains the single source of truth.

> Separating storage and compute puts all data once in shared object storage and runs queries on independent clusters. You can resize, add or stop compute in seconds without moving data, run isolated workloads on the same data, and pay for each side separately.
