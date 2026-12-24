**Problem.** For every pair of `user_id` and `event_type`, keep only the event with the latest `ts` (timestamp: when it happened). Events may arrive out of time order.

| user_id | event_type | ts | keep? |
|---|---|---|---|
| 1 | click | 09:05 | no |
| 2 | click | 09:10 | yes |
| 1 | buy | 09:12 | yes |
| 1 | click | 09:20 | yes |
| 2 | click | 09:08 | no |

```python
def latest_events(events):
    latest = {}
    for e in events:
        key = (e["user_id"], e["event_type"])
        old = latest.get(key)
        if old is None or e["ts"] > old["ts"]:
            latest[key] = e
    return list(latest.values())

rows = [(1, "click", "09:05"), (2, "click", "09:10"),
        (1, "buy", "09:12"), (1, "click", "09:20"),
        (2, "click", "09:08")]
events = [{"user_id": u, "event_type": t, "ts": ts}
          for u, t, ts in rows]
for e in latest_events(events):
    print(e["user_id"], e["event_type"], e["ts"])
# 1 click 09:20
# 2 click 09:10
# 1 buy 09:12
```

**The idea.** A **composite key** is a key made of several fields. Here it is the tuple `(user_id, event_type)`. The dictionary `latest` has one slot per key. Store the first event for a key, then replace it only when a later one turns up.

The times compare correctly as text because they all have the same `HH:MM` shape. Real data needs the date too, in one fixed format and time zone.

**Trap: "the last one wins".** Writing `latest[key] = e` without the check keeps the event that **arrived** last. For user 2 that is 09:08, although 09:10 is newer.

It is one pass, O(n) time for n events, and the memory grows with the number of different keys.

**Listed in public interview-prep sources:** data engineer roles. Sources: [dev.to](https://dev.to/datadriven/top-12-python-interview-problems-for-data-engineers-with-answers-54mh), [dev.to](https://dev.to/datadriven/the-6-python-data-engineering-interview-questions-you-will-actually-be-asked-in-2026-504j), [interviewbit.com](https://www.interviewbit.com/python-interview-questions-for-data-analyst/), [stratascratch.com](https://stratascratch.com/blog/python-coding-interview-questions).

> "I use a dictionary keyed by the tuple of user and event type. For each event I replace the stored one only if the new timestamp is later, so late-arriving events cannot overwrite newer ones. That is one O(n) pass."
