The **deploy mode** of a Spark application says **where the driver runs**: on the machine you submitted from, or inside the cluster. (The driver is the one process that runs your program and coordinates the executors.)

Why care: "Client mode vs cluster mode?" is a common Spark interview question, and choosing the wrong mode is a classic reason a nightly job dies for no visible reason.

**Client mode: the driver runs where you submitted.**

```bash
spark-submit --master yarn --deploy-mode client job.py
```

The driver starts on your machine: your laptop, a notebook server, or an **edge node** (a gateway machine next to the cluster that people log in to). Executors still run in the cluster. Output and errors print straight to your screen, which is great for notebooks, exploring and debugging.

The catch: the driver lives on that machine. Close the laptop or lose the network, and the driver dies. Without a driver the executors have nobody to report to, so **the whole application fails**. The driver also sits further from the executors, so every message travels further.

**Cluster mode: the driver runs inside the cluster.**

```bash
spark-submit --master yarn --deploy-mode cluster job.py
```

`spark-submit` ships your program to the cluster, and the cluster manager starts the driver on one of the cluster's own machines. Your machine is free as soon as the job is accepted: **you can walk away**. Logs live in the cluster, so you read them there. This is the normal choice for scheduled production jobs.

**Local mode: no cluster at all.**

```bash
spark-submit --master "local[4]" job.py
```

The driver and the work run in **one process** on one machine, using 4 threads (parallel lines of work inside a process) as stand-ins for executor cores; `local[*]` uses every core. It is for development, unit tests and small samples, not for data bigger than one machine.

**Rule of thumb.**
- Interactive work or a notebook: client mode.
- Scheduled or long production jobs: cluster mode.
- Writing and testing code on a laptop: local mode.

> The deploy mode is where the driver runs. Client mode keeps it on the submitting machine: good for interactive work, but the job dies if that machine goes away. Cluster mode runs it inside the cluster for production jobs. Local mode runs everything in one process for development.
