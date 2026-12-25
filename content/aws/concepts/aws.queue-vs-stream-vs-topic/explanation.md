AWS has four main messaging services, and each fits a different shape of traffic. You can pick the right one by asking **three questions** in order.

Why care: "When do you pick SQS, SNS, Kinesis or EventBridge?" is one of the most common AWS design questions, and interviewers want the reasoning, not a list.

**The three questions.**
1. **Do several consumers need to read an ordered, high-volume stream, or replay it later?** Then use **Kinesis Data Streams**: a log split into shards, ordered per partition key, kept for a retention period, where each consumer tracks its own position.
2. **Otherwise, does each message go to exactly one worker?** Then use **SQS**: a queue that holds each task until one worker receives it and deletes it.
3. **Otherwise the same event goes to several consumers.** Do you need routing by content, events from AWS services or SaaS apps, or schedules? Then use **EventBridge**: rules match each event and send it to targets. If not, use **SNS**: a topic that pushes a copy to every subscriber, fast and at high volume.

**Worked examples.**

```text
resize every uploaded image            -> SQS (one worker per task)
order placed -> email, billing, stats  -> SNS, one SQS queue per consumer
"server stopped" alert, nightly job    -> EventBridge (AWS event, schedule)
clickstream read by analytics + fraud  -> Kinesis (ordered, replayable)
```

**They combine.** Real systems mix them. SNS and EventBridge push and do not store, so an important consumer usually gets its own SQS queue behind them. A Kinesis stream can feed a Lambda function. Choose per hop, not per system.

**Ordering is per key, never global.** SQS FIFO keeps order within a message group; Kinesis keeps order within a shard. Order holds end to end only if every hop keeps the same key.

**A quick contrast.**
- SQS: pull; one consumer per message; stored until deleted.
- SNS: push; every subscriber; not stored.
- EventBridge: push by rules; matching targets; not stored for pulling (archive and replay are optional).
- Kinesis: consumers read; every consumer reads all; stored for the retention period.

> Ask three questions: need an ordered, replayable stream for several readers? Kinesis. Each task to one worker? SQS. One event to many? EventBridge if you need content routing, AWS events or schedules, otherwise SNS, usually with an SQS queue per consumer.
