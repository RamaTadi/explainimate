**Distributed tracing** follows **one request** through every service it touches and records how long each step took. **AWS X-Ray** is AWS's tracing service.

**The problem it solves.** A checkout request goes through API Gateway, a Lambda function, DynamoDB and an outside payments API. Some requests take over a second. Metrics tell you latency is high. Each service's logs show its own work. Neither tells you **where in the chain** the time went.

**How a trace is built.**
1. When the request enters, it gets a **trace ID**, a unique label for this one request.
2. The ID travels with every downstream call, inside a request header.
3. Each service records a **segment**: when its work started and ended, and whether it failed. Calls it makes to other services, such as the database query, are recorded as **subsegments** with their own timings.
4. Everything is sent to X-Ray, which groups the pieces by trace ID.

**What you see.** A **waterfall**: one bar per segment on a shared timeline (illustrative numbers).

```text
API Gateway    |================================| 1200 ms
Lambda          |==============================|  1150 ms
  DynamoDB       |=|                                40 ms
  payments API     |==========================|    980 ms
```

The answer jumps out: the payments call is about 80% of the time. The fix belongs there, for example a tighter timeout, a cache, or making that call asynchronous. X-Ray also draws a **service map**, a diagram of which services call which, coloured by latency and errors.

**Turning it on.** Enable tracing on API Gateway and Lambda, and add the X-Ray SDK or OpenTelemetry instrumentation to your code so outgoing calls are recorded.

**Sampling.** X-Ray records only a **sample** of requests, to limit cost and overhead. That is enough to spot patterns, but a specific single request may not have been traced.

> Metrics say something is slow, logs say what each service did, and traces say where the time went. X-Ray passes a trace ID through every hop, collects each service's timed segments, and shows them as a waterfall and a service map.
