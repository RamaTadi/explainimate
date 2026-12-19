Tasks fail: an API times out, a database is busy. Airflow gives you two tools for it. **Retries** decide how hard a task tries before giving up. **Trigger rules** decide what the tasks after it do.

Why care: "How do you handle task failures in Airflow?" and "What are trigger rules?" are standard orchestration questions.

```python
extract = PythonOperator(
    task_id="extract", python_callable=pull_api,
    retries=2, retry_delay=timedelta(minutes=5),
    on_failure_callback=notify_team)
cleanup = BashOperator(
    task_id="cleanup", bash_command="rm -r /tmp/sales",
    trigger_rule="all_done")
extract >> transform >> load >> cleanup
```

**Retries.** `retries=2` means two more tries after the first one, so three in all. When a try fails, the task goes into the state **up_for_retry** and waits `retry_delay`, here 5 minutes, before the next try. Only when the last try fails is it marked **failed**. Then `on_failure_callback` runs: a function Airflow calls when the task fails, for example to post a message to the team's chat.

Retries help only with **transient** errors, ones that go away on their own, like a timeout. A bug or bad data fails the same way three times. And a retry reruns the whole task, so the task must be idempotent: running it twice must give the same result as running it once.

**Trigger rules.** Every task has a **trigger rule**: the condition on its **upstream** tasks (the ones directly before it) that must hold before it starts. The default is `all_success`: start only if every upstream task succeeded.

So when `extract` fails, `transform` is not run. It is marked **upstream_failed**, and so is `load` after it. That is usually what you want: never transform data that never arrived.

But `cleanup` should delete the temporary files whatever happened. Under the default rule it would be skipped too, and the files would pile up. With `trigger_rule="all_done"` it starts once every upstream task has **finished**, in any state.

The rules you will meet most:
- `all_success` (default): every upstream succeeded.
- `all_done`: every upstream finished, success or not. For cleanup.
- `one_failed`: at least one upstream failed. For an alerting task.
- `none_failed`: no upstream failed; skipped ones are fine. For joining after a branch, where one path is skipped on purpose.

> Retries rerun a failed task a set number of times with a delay, for transient errors only, and need idempotent tasks. Trigger rules decide whether a task runs given its upstream states: all_success by default, all_done for cleanup, one_failed for alerts.
