Airflow has three words that sound alike: **operator**, **task** and **task instance**. Interviewers ask for the difference, and then about **sensors**, a kind of task that waits.

**Operator: the template.** An operator is a Python class for one kind of work. `BashOperator` runs a shell command; `PythonOperator` runs a Python function; SQL operators run a query. On its own it does nothing; it is a blank form.

**Task: the template filled in.** Creating an operator inside a DAG, with a `task_id` and arguments, gives a **task**:

```python
extract = BashOperator(task_id="extract",
                       bash_command="python extract.py")
load = BashOperator(task_id="load",
                    bash_command="python load.py")
extract >> load
```

One operator class, two tasks. Each task is a node in the DAG.

**Task instance: one run of a task.** A DAG runs once per schedule, for example daily. Each run creates a **task instance** for every task: `extract` for 17 December and `extract` for 18 December are two task instances. Each has its own **state** (queued, running, success, failed), its own logs and its own retries. When the UI shows a grid of green and red squares, each square is a task instance.

**Sensor: a task that waits.** Often a task should start only when something outside Airflow is ready, such as a partner's file landing. A **sensor** is an operator that checks a condition every `poke_interval` seconds and succeeds as soon as it is true, which lets downstream tasks start:

```python
wait = FileSensor(task_id="wait_for_file",
                  filepath="/data/orders.csv",
                  poke_interval=300, timeout=3600,
                  mode="reschedule")
wait >> load
```

Checking every 5 minutes, a file that lands at 02:12 is seen at the 02:15 check. If it never arrives, the sensor fails after `timeout` (an hour), so you hear about it.

The catch: in the default mode a waiting sensor keeps a worker slot busy the whole time. Ten sensors waiting all night can block real work. `mode="reschedule"` gives the slot back between checks.

**XCom** ("cross-communication") lets one task pass a small value, such as a file path or a row count, to a later task. It has limits, covered next.

> An operator is a template for a kind of work; a task is an operator with a task_id and arguments in a DAG; a task instance is one run of a task for one DAG run, with its own state. A sensor is a task that waits for a condition, checking every interval until it succeeds or times out.
