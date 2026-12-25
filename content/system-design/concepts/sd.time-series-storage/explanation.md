**Time-series data** is a stream of measurements over time, like each server's CPU use every 10 seconds. A time-series store keeps recent data in full detail, older data as summaries, and deletes the oldest.

**Why care:** "how would you store metrics from a million servers?" is a classic design question. Keeping every point forever is not affordable, so the answer is about what to keep and for how long.

**One point** has three parts:

```text
series                 time       value
cpu{host="web1"}       12:04:10   41
```

The **series** is the metric name plus its labels. Each distinct combination, such as CPU on web1, is its own series.

**How it is stored.** Points arrive in time order, so the store groups them into **blocks** by time window, for example one block per hour. New points are appended to the newest block, and old blocks never change. A query like "web1's CPU over the last hour" reads only the blocks in that range.

**The volume problem.** One point every 10 seconds is 8,640 points per series per day. Multiply that by every metric on every server.

**Downsampling** replaces many fine points with one summary point:

```text
six 10 s points: 40 44 42 47 39 40
one 1-minute point: avg 42, min 39, max 47
```

Keeping min and max means short spikes still show on old charts.

**Retention** sets how long each level of detail lives. An example plan:

```text
raw 10 s points      kept 7 days
1-minute points      kept 30 days
1-hour points        kept 1 year
```

For one series over a year, that stores 112,440 points instead of 3,153,600: about 28 times fewer. Recent data stays detailed for debugging, and old data still shows the trend.

**Deleting is cheap.** Because data is grouped by time, everything older than the cut-off sits in whole blocks. The store **drops whole blocks** at once instead of hunting for individual old points.

> A time-series store appends points into time blocks so writes and time-range reads are cheap. It downsamples older data into averages, min and max, and enforces retention by dropping whole expired blocks, keeping storage bounded.
