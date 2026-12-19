Every Airflow DAG run carries a date, and it is usually not the date the run happened. Getting this right is what makes reruns and backfills safe.

Why care: "What is the logical (execution) date?" and "What is catchup?" are standard Airflow questions.

**The schedule.** A DAG says how often to run and from when:

```python
with DAG("daily_sales", schedule="@daily",
         start_date=datetime(2026, 12, 15),
         catchup=True):
    BashOperator(task_id="load",
                 bash_command="load.py {{ ds }}")
```

**The logical date: which data, not when.** A daily DAG processes one day of data at a time. That day is the run's **data interval**, and its start is the run's **logical date** (older docs call it the execution date). In the classic interval-based setup, the run for 18 December covers 18 Dec 00:00 to 24:00 and starts **after** that interval ends, at 00:00 on 19 December, because only then is the whole day's data in.

`{{ ds }}` is filled in with the logical date, `2026-12-18`. So the task always knows which day it is for. Rerun that run in January and it still processes 18 December, overwriting that day's partition. That is why jobs should use the logical date, never "today".

**Catchup: filling the gaps.** Say you switch the DAG on at 09:00 on 19 December, but `start_date` is 15 December. Four whole days, 15 to 18, have no run yet.

- `catchup=True`: the scheduler immediately creates a run for each missed day, oldest first. This is a **backfill** done by the scheduler, and it is safe only if each run is idempotent: running a day twice gives the same result.
- `catchup=False`: it creates only the most recent one, 18 December, and carries on from there. Older days can still be filled later with an explicit backfill command.

Set `catchup` explicitly; the default differs between setups, and an unexpected catchup can launch hundreds of runs.

**Event triggers.** Instead of a clock, a DAG can be scheduled on a **dataset**, which newer versions call an **asset**: `schedule=[orders]` runs `daily_sales` whenever an upstream task reports that it updated the orders data. This avoids guessing when upstream data will be ready.

> The logical date names the data interval a run covers, not when it ran; a daily run for 18 Dec starts once 18 Dec is over and should use that date in its work. Catchup creates runs for every missed interval since start_date, a scheduler-driven backfill. DAGs can also run when an upstream dataset is updated.
