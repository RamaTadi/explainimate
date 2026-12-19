A **watermark** is a stream job's running guess of "how far event time has got". It lets the job decide when a window is finished, even though events arrive late and out of order.

Why care: "What is a watermark, and what happens to late events?" is a standard streaming interview question.

**The problem.** A job counts clicks in 5-minute windows by **event time**, the time the click happened. Clicks reach the job late: a phone loses signal and sends a 12:03 click at 12:20. So when can the 12:00–12:05 window be called finished? Wait forever and nothing is ever emitted; close it too early and late clicks are lost.

**The rule.** The job tracks the latest event time it has seen and subtracts an allowed **delay** you choose:

```
watermark = latest event time seen - delay
```

With a 5-minute delay, after seeing a 12:12 click the watermark is 12:07. It means "I assume nothing older than 12:07 is still on its way".

- A window **closes** once the watermark passes its end. Its final count is emitted and its memory freed. The 12:00–12:05 window closes as soon as the watermark reaches 12:07.
- A **late event that is newer than the watermark** still finds its window open, so it is counted. A 12:08 click arriving after the 12:12 one lands in the open 12:05–12:10 window.
- A **late event older than the watermark** belongs to a window that is already closed. It is dropped, or sent to a separate "late data" output if the engine offers one.

In Spark it is one line before the window:

```python
(clicks.withWatermark("event_time", "5 minutes")
       .groupBy(window("event_time", "5 minutes"))
       .count())
```

**Choosing the delay is a trade-off.**
- Bigger delay: fewer dropped events and more complete counts, but every result comes out later and more open windows sit in memory.
- Smaller delay: fast results and little memory, but more events dropped.

Measure how late your real events arrive and pick a delay that covers almost all of them; correct the rare stragglers with a later batch job if they matter.

> A watermark is the latest event time seen minus an allowed delay. A window is finalised when the watermark passes its end; a late event still newer than the watermark is counted, an older one is dropped. A bigger delay trades speed and memory for completeness.
