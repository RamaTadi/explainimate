Spark Structured Streaming and Flink both process endless streams of events, but they handle each event differently. Spark normally gathers events into tiny batches; Flink handles every event the moment it arrives.

Why care: "Flink vs Spark Streaming?" is a common mid-level question, and the answer is really about **latency**: the delay between an event arriving and its result coming out.

**Spark: micro-batches.** Spark's normal mode is **micro-batch**. On every **trigger**, say once a second, it takes all the events that arrived since the last batch and runs them through your query as one small batch job, then writes the results.

Illustrative timeline with a 1-second trigger and 0.3 seconds of work per batch:

- events arrive at 0.2, 0.5 and 0.9 s → batch starts at 1.0 s → results at 1.3 s;
- the 0.2 s event waited **1.1 s**, the 0.9 s event 0.4 s.

So latency is roughly "time until the next trigger + batch run time": from a fraction of a second to a few seconds. In return, each batch is efficient, and the code is the same DataFrame code you use for batch jobs.

**Flink: one event at a time.** Flink's operators (the steps of the job, such as filter, count, join) run all the time. Each event flows through them as soon as it arrives and its result is passed on immediately, typically within milliseconds. There is no waiting for a batch to fill.

Spark also offers a lower-latency mode, but micro-batch is the default and what most jobs run.

**What they share.** Both keep state, use event time and watermarks, and recover from crashes with checkpoints, so both can give correct results after failures.

**How to choose.**
- **Spark** when seconds are fine (dashboards, loading a lake), the team already knows Spark, and you want one engine and one API for batch and streaming.
- **Flink** when you need millisecond reactions (fraud checks, alerts) or fine control over event time, timers and large state, and can run a separate system.

> Spark Structured Streaming runs micro-batches: it collects events until the next trigger and processes them together, giving sub-second to seconds of latency and one API with batch. Flink processes each event as it arrives, giving millisecond latency and finer control of state. Choose by how fast the result must be acted on.
