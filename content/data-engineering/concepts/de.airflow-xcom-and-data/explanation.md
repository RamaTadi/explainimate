Two Airflow tasks often need to share something: `extract` produces data, `transform` needs it. But each task may run on a **different worker**, often a different machine, so they can't share Python variables, memory or local files. **XCom** ("cross-communication") is Airflow's way to hand a **small** value from one task to the next.

Why care: "What is XCom, and why not pass big data through it?" is a very common Airflow question.

**How it works.** When a task returns a value, Airflow stores it as a row in the **metadata database**, the SQL database that also holds every task's state. A later task reads it back. With the `@task` decorator this looks like normal Python:

```python
@task
def extract():
    df = read_orders()
    path = "s3://lake/orders/2026-12-18.parquet"
    df.to_parquet(path)        # the data goes to storage
    return path                # only this string goes to XCom

@task
def transform(path):
    df = pd.read_parquet(path)

transform(extract())
```

Behind the scenes, `extract`'s return value is written to an XCom row, and Airflow pulls it and passes it to `transform`. (With classic operators you call `ti.xcom_pull(task_ids="extract")` yourself.) In a real DAG the date in the path comes from the run's date, not a fixed string.

**What not to do.** Suppose `extract` returned the DataFrame itself, five million rows. Airflow would try to serialise it into one row of the metadata database. That database is what the scheduler reads to decide every next task, and what the web UI reads to draw every screen. A giant value:
- bloats the database and slows the scheduler and the UI for **every** DAG;
- may hit the database's size limit or fail to serialise;
- makes Airflow, an orchestrator, act as a data store, which it is not built to be.

**The habit.** Data goes to storage built for data, such as object storage or a warehouse table. XCom carries only what points to it or describes it: a path, a table name, a row count, a flag. Airflow can be configured to keep large XCom values in object storage instead, but passing a path works everywhere and keeps tasks easy to rerun.

> XCom passes small values between tasks by storing them in Airflow's metadata database, because tasks may run on different machines. Large data through XCom bloats that database and slows all of Airflow, so write the data to storage and pass its path.
