There are two basic ways to process data. **Batch** processing collects data over a period and processes it all together on a schedule. **Streaming** processes each event as soon as it arrives, continuously.

Why care: "What is the difference between batch and stream processing, with a use case for each?" is asked in almost every data engineering interview. The answer decides how fresh your results are and how hard the pipeline is to run.

**Follow one order.** A customer orders at 09:00.

```
batch      orders pile up all day -> one run at 02:00 -> dashboard updated
           the 09:00 order appears about 17 hours later
streaming  each order is processed as it arrives -> dashboard updated
           the 09:00 order appears a few seconds later
```

**Batch.** The input is a finished set with a clear end, such as "all of yesterday's orders". The job runs, finishes and stops. It is simple to build, cheap (it runs only when scheduled) and easy to rerun if something went wrong.

**Streaming.** The input never ends: events (small messages saying "this just happened") keep arriving. The pipeline runs all the time and updates results within seconds. That speed has a price. It costs more, because it is always running. It is also harder to build: events can arrive late or out of order, and running totals must survive a crash.

**Choose by how fast someone must act on the result.**
- Daily revenue report, monthly invoices, nightly model training: **batch**. Nobody acts on them faster than daily.
- Blocking a fraudulent card payment, alerting when a server fails, live delivery tracking: **streaming**. Seconds matter.

**Streaming is not automatically better.** A real-time dashboard that a manager reads once each morning is pure cost. A middle ground exists: **micro-batch**, which runs small batches every minute or so and gives fresh-enough results with batch-style simplicity.

The rule of thumb: pick the slowest approach that still meets the deadline for acting on the result.

> Batch collects data over a period and processes it together on a schedule, so results can be hours old; streaming processes each event as it arrives, within seconds, but costs more and is harder to run. I choose by how fast someone must act.
