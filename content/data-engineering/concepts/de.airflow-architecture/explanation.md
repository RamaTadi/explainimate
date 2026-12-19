Airflow, the most widely used orchestrator, is a few cooperating parts. Knowing them lets you answer "Explain Airflow's architecture" and debug "why isn't my task running?".

**The parts.**
- **DAG files**: Python files in a folder, each defining a DAG (tasks plus their dependencies) and its schedule.
- **Scheduler**: the brain. It reads the DAG files, and when a schedule is due it creates a **DAG run** (one run of the whole DAG for one date). It decides which tasks are ready: those whose upstream tasks have all succeeded.
- **Executor**: the part of the scheduler that decides *how* ready tasks run: as local processes, through a queue to a pool of worker machines, or as one container per task.
- **Workers**: the processes that actually run your task's code.
- **Metadata database**: a normal SQL database (usually Postgres) holding every DAG run, every task's **state**, retries and history.
- **Web UI**: green and red boxes; it only reads the metadata database.

**One task's journey.** Take a DAG with `extract >> transform`, due at midnight.

1. The scheduler has parsed the file and knows the DAG. At midnight it creates a DAG run.
2. `extract` has nothing upstream, so the scheduler marks it **scheduled**, and the executor puts it in the queue: **queued**.
3. A worker picks it up and runs it: **running**, then **success**. Each state change is written to the metadata database.
4. On its next loop the scheduler reads the database, sees `extract` succeeded, so `transform` is now ready. It is queued, and a worker runs it, maybe on another machine.

**The key idea: they coordinate through the database.** The worker that ran `extract` never calls `transform`. The scheduler and workers don't talk to each other directly; they read and write task states in the metadata database, and the UI shows what is there. This is why:
- tasks can run on any worker;
- if a worker dies, its task stops reporting, the scheduler notices, marks it failed and can retry it;
- a slow or overloaded metadata database slows all of Airflow.

> Airflow's scheduler parses DAG files, creates DAG runs and decides which tasks are ready; the executor sends them to workers, which run the code; every state change is stored in the metadata database, which the scheduler reads to queue the next tasks and the web UI displays.
