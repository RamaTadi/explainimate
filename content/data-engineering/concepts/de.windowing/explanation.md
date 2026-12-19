A stream never ends, so "count the clicks" has no final answer. A **window** cuts the stream into finite groups of events, usually by event time, so each group can be counted, summed or averaged and the result emitted.

Why care: "Tumbling vs sliding window?" and "What is a session window?" are standard streaming questions, and picking the wrong window silently changes what a metric means.

**The example** (illustrative). Clicks happen at these seconds: 2, 7, 9, 21, 24, 41, 44, 47, 55.

**Tumbling windows: fixed size, no overlap.** With 20-second windows the stream is cut into [0, 20), [20, 40), [40, 60). Each event falls in exactly one window:

```text
[0, 20): 3    [20, 40): 2    [40, 60): 4
```

Use them for reports by period: clicks per minute, sales per hour.

**Sliding windows: fixed size, overlapping.** A 20-second window that starts every 10 seconds gives [0, 20), [10, 30), [20, 40), [30, 50), [40, 60). They overlap, so one event lands in two windows: the click at 24 counts in both [10, 30) and [20, 40).

```text
[0,20): 3  [10,30): 2  [20,40): 2  [30,50): 3  [40,60): 4
```

Use them for smooth, frequently updated figures, such as "clicks in the last 20 seconds, updated every 10". Some tools call these **hopping** windows; the idea is the same.

**Session windows: follow activity.** A session stays open while events keep coming and closes after a **gap**, a quiet period, with no events. With a 10-second gap:

```text
session 1: 2, 7, 9          (next click is 12 s later: closed)
session 2: 21, 24           (next click is 17 s later: closed)
session 3: 41, 44, 47, 55
```

Sessions have no fixed size; each lasts as long as the activity. They are usually kept per key, for example per user, to measure visits: how long a user stayed and what they did.

**What they share.** Every window holds state, a running count per open window, until it closes and emits its result. Because events can arrive late, the job must decide how long to keep a window open after its end time; that is what watermarks decide, in the next lesson.

> A window turns an endless stream into finite groups by event time. Tumbling windows are fixed and non-overlapping, so each event is in one; sliding windows are fixed but overlap, so an event can be in several; session windows close after a gap of inactivity.
