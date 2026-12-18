Every Spark application has three kinds of parts: one **driver** that plans and coordinates, many **executors** that do the work, and a **cluster manager** that hands out machines.

Why care: "Explain Spark architecture" is asked in almost every Spark interview, and most out-of-memory and "job died" problems make sense once you know which part runs where.

**The driver** is the process that runs your main program, the one that creates the `SparkSession`. It turns your code into a plan, splits the plan into **tasks** (one task per partition, a chunk of the data), sends tasks to executors, tracks their progress, and receives small results. There is exactly one driver per application.

**Executors** are processes that run on the worker machines. Each executor gets some memory and a number of **cores**; each core runs one task at a time. Executors read data, run tasks, keep cached data in their memory, and report back to the driver.

**The cluster manager** owns the machines. Kubernetes, YARN or Spark's own standalone manager can play this role. It starts executors when the driver asks for them. It does **not** run your code or carry your data.

**One run, step by step.**
1. You submit the application; the driver starts.
2. The driver asks the cluster manager for resources, say 3 executors with 4 cores each.
3. The cluster manager launches the executors, and they **register directly with the driver**.
4. Your code calls an action such as `write` or `count`. The driver builds tasks, 12 here, and sends them to the 12 free cores.
5. Executors run the tasks and send status and results **straight to the driver**.

**When things fail.**
- An executor dies: the driver re-runs its tasks on the remaining executors. The job slows down but survives.
- The driver dies: the whole application dies, because nobody else knows the plan.
- `collect()` copies the full result into the driver's memory. On big data that crashes the driver, so write results to storage instead.

Where the driver runs, on your own machine or inside the cluster, is called the **deploy mode**; that is a separate concept.

> One driver runs my program, plans it and schedules tasks; executors on worker machines run the tasks, one per core, and hold cached data; the cluster manager only allocates machines. Executors talk to the driver directly, and losing the driver kills the application.
