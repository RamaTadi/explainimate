**Orchestration** means letting a tool run your pipeline's steps for you: start them on a schedule, in the right order, retry the ones that fail, tell someone when something breaks, and keep a record of every run. The tool is called an **orchestrator**; Airflow is the best-known one.

Why care: "What is workflow orchestration, and why not just use cron?" is one of the first questions in a data engineering interview.

**Cron, the simple way.** **Cron** is the standard Unix scheduler: it starts a command at a clock time. A nightly pipeline might be three cron lines:

```
0 1 * * *  python extract.py     # 01:00
0 2 * * *  python transform.py   # 02:00
0 3 * * *  python load.py        # 03:00
```

This works until a night goes wrong. Say the source system is down and `extract` fails at 01:20:

- cron doesn't know `transform` needs `extract`, so at 02:00 it runs `transform` anyway, on yesterday's file;
- at 03:00 `load` publishes yesterday's numbers as today's;
- nothing retries `extract`, and nobody is told. The first alert is a manager asking why the dashboard looks odd.

The schedule was only a guess that each step finishes within an hour.

**What an orchestrator adds.** You describe the pipeline as **tasks** plus **dependencies** ("transform runs after extract succeeds"). Then the orchestrator:

1. **Orders** the work: a task starts as soon as the tasks it depends on succeed, not at a guessed time.
2. **Retries** a failed task automatically, for example 3 times, 5 minutes apart. A short outage at the source heals itself.
3. **Stops and alerts**: if retries run out, downstream tasks don't run on bad data, and the team gets a message.
4. **Keeps history**: every run's status, logs and duration in one screen, so you can rerun the failed task or rerun past dates.

Cron is still fine for a single, independent script where a missed run doesn't matter. Once steps depend on each other, you want an orchestrator.

> Orchestration is running a workflow of dependent tasks with a tool that schedules them, starts each only after its dependencies succeed, retries failures, alerts on errors and records every run. Cron only fires commands at clock times, so failures are silent and later steps run on bad data.
