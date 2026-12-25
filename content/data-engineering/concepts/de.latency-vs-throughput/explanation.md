**Latency** is how long one item takes to get through a system. **Throughput** is how many items get through per second. They sound alike, but they measure different things, and improving one can hurt the other.

Why care: "What is the difference between latency and throughput?" is a standard question, and the answer explains why batch and streaming pipelines behave so differently.

**A picture: a motorway.** Latency is how long one car takes from entrance to exit. Throughput is how many cars pass the exit per hour. Adding lanes lets more cars through per hour, but each car's journey takes just as long.

**The same with a pipeline step.** Suppose a step takes 2 seconds per item and handles one item at a time (illustrative numbers):

```
1 worker:   latency 2 s per item   throughput 1 item / 2 s = 0.5 per second (30 per minute)
4 workers:  latency 2 s per item   throughput 4 items / 2 s = 2 per second (120 per minute)
```

Four workers in parallel quadruple the throughput, but each item still takes 2 seconds. **Parallel work raises throughput, not latency.** To cut latency you must make each item's own path faster.

**Batching trades latency for throughput.** Instead of one item at a time, collect 100 items and process them together. A run has fixed costs, such as starting up and writing the output, and a batch shares them across 100 items, so more items get through per second. But every item now **waits for the batch to fill** before work starts. If items arrive 2 per second, the first one waits about 50 seconds for the other 99, then the batch is processed. Throughput goes up; latency goes from seconds to about a minute.

**This is batch vs streaming in one sentence.** Batch processing favours throughput: a nightly job moves a whole day's data cheaply but hours late. Streaming favours latency: each event is handled within seconds, at a higher cost per event.

**Which one matters depends on the job.** A fraud check on a card payment needs low latency. A nightly load of a full day's data needs high throughput; a few extra minutes don't matter.

> Latency is the time one item takes to get through; throughput is how many items get through per second. Adding parallel workers raises throughput but not latency, and batching raises throughput while increasing latency.
