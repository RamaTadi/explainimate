Every event in a stream has two times. **Event time** is when it happened, stamped on the event by the phone, sensor or server that produced it. **Processing time** is when the stream job actually sees it, read from the job's own clock.

Why care: "Event time vs processing time?" is a standard streaming question, and mixing them up quietly puts data in the wrong minute, hour or day.

**Why the two differ.** Events travel. Most arrive a second or two after they happen, but a slow network adds tens of seconds, and a phone that was offline sends its events minutes or hours later. So events arrive **late** and **out of order**.

**A small example** (illustrative times). We count clicks per minute.

```text
event  happened (event time)  arrived (processing time)
A      10:00:05               10:00:07
F      10:00:22               10:03:10   phone was offline
B      10:00:40               10:00:42
C      10:00:57               10:01:55   slow network
D      10:01:15               10:01:17
E      10:01:35               10:01:37
```

Counting by **processing time**, minute 10:00 gets 2 clicks (A, B), 10:01 gets 3 (C, D, E) and 10:03 gets 1 (F). Counting by **event time**, 10:00 gets 4 (A, B, C, F) and 10:01 gets 2 (D, E). Only the event-time answer says what really happened in each minute.

**The trade-off.**

- **Processing time** is simple and immediate: when the minute on the job's clock ends, the count is final. But the answer depends on when the job ran. Replay the same events next week and every event lands in a different minute.
- **Event time** is correct and repeatable: the same events always give the same counts, however late they arrive or however often you replay them. The price is waiting. The job never knows for sure that minute 10:00 is complete, because F might still be on its way. It must decide how long to wait for late events, which later lessons cover with watermarks.

**Rule of thumb.** Use event time for anything that reports what happened when: analytics, billing, fraud rules over time. Processing time is fine for operational questions about the job itself, such as how many events it handled in the last minute.

> Event time is when the event happened, stamped at the source; processing time is when my job sees it. Events arrive late and out of order, so I group by event time for correct, repeatable results, and decide how long to wait for late events.
