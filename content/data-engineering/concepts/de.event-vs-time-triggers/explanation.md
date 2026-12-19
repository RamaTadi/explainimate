A pipeline needs something to tell it "start now". That something is a **trigger**, and there are two kinds: the clock, or an event.

Why care: "How do you trigger a pipeline when a file arrives?" is a common orchestration question.

**Time-based: start at a fixed time.** A partner drops `sales_2026-12-18.csv` into storage, usually around 01:30. You schedule the load for 02:00 with a **cron** expression, a short text that names a time (`"0 2 * * *"` means minute 0 of hour 2, every day). Simple and predictable.

But the clock is a guess. Tonight the file lands at 02:40. The 02:00 run finds no file. Either it fails, or worse, it loads an empty day and reports success, and the morning dashboard shows zero sales.

**The middle ground: a sensor.** Keep the 02:00 schedule, but make the first task a **sensor**, a task that checks a condition every few minutes and succeeds once it is true:

```python
wait = FileSensor(task_id="wait_for_file",
                  filepath="sales_{{ ds }}.csv",
                  poke_interval=600, timeout=4 * 3600)
wait >> load
```

At 02:40 the sensor sees the file and the load starts. If the file never comes, the sensor fails after its timeout and someone is alerted. The cost: the run starts on the clock and then sits waiting.

**Event-based: start when it happens.** Instead of asking "is it there yet?", let the world tell you. The storage service can send a **notification** (a small message saying "this file was just written"), and that message starts the run at 02:40, the moment the file lands. An upstream DAG that marks a dataset as updated works the same way. No guessing, no polling.

**The blind spot of events.** If the file never arrives, no event fires. No run starts, so nothing fails, so nobody is told. Every event-driven pipeline needs a **deadline check**: "if there is no fresh data by 06:00, alert".

**Choosing.**
- Time-based when inputs are reliably ready, or a report must go out at a fixed hour.
- A sensor when you want a clock but the input is sometimes late.
- Event-based when inputs arrive at unpredictable times and you want the freshest result.

> A time trigger runs at a fixed time and can run before its input exists; an event trigger runs when the input lands, so it is never early, but if the input never comes nothing runs. A sensor is the middle ground. With events, add a deadline alert for missing data.
