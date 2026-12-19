Joining two streams means pairing events from two never-ending inputs that share a key. The difficulty: the partner of an event may not have arrived yet, so the job must **remember** events until their match turns up.

Why care: "How do you join two streams?" is a senior streaming question, and the answer is mostly about state and memory.

**The example.** An ad platform has two streams: **impressions** (an ad was shown) and **clicks** (an ad was clicked), both carrying `ad_id`. We want each click paired with its impression, counting it only if it came within 10 minutes.

**Stream-stream join: buffer both sides.**
1. Every impression is stored in the job's state, keyed by `ad_id`. Every click is stored too.
2. When an event arrives it is checked against the stored events of the **other** side with the same key. A match is emitted straight away.
3. Order doesn't matter. A click for ad C may arrive before C's impression (networks are slow); the click simply waits in state, and when the impression arrives it finds the click and the pair is emitted.

**Why a time limit is required.** Without one, any old impression could still be clicked one day, so nothing can ever be thrown away and the state grows until memory runs out. The condition "click within 10 minutes" plus a **watermark** (the job's running estimate of how far event time has got) fixes it: once the watermark passes an impression's time plus 10 minutes, no acceptable click can still match it, so it is removed.

```python
impressions.withWatermark("shown_at", "5 minutes").join(
    clicks.withWatermark("clicked_at", "5 minutes"),
    expr("""imp_ad_id = click_ad_id AND
            clicked_at >= shown_at AND
            clicked_at <= shown_at + interval 10 minutes"""))
```

**Stream-table join: just a lookup.** Joining an **orders** stream to a **customers** table is different. The table is a lookup holding the current row per key. Each order looks up its customer once and is emitted immediately; orders are not buffered. The order sees the table as it is at that moment, so a customer who changes country later does not change earlier output.

**Outer joins** must wait too: an impression with no click can only be emitted as "no click" once the time limit has passed.

> A stream-stream join buffers both sides in state by key and emits a pair when the other side's match arrives. A time bound plus watermarks lets old events be removed, otherwise state grows forever. A stream-table join is a per-event lookup into the current table, with nothing buffered from the stream.
