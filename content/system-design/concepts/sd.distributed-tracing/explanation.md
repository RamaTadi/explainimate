**Distributed tracing** follows one request through many services by giving it a **trace id** and passing that id along on every call. Each service records what it did, and the pieces are joined back into one picture.

**Why care:** "how do you debug a slow request across ten services?" and "how is the trace id passed along?" are standard mid-level and senior questions.

**The pieces.**

- A **trace id** is a random id for one request, created by the first service that sees it.
- A **span** is one timed piece of work: a name, a start time, a duration, its own span id and its **parent** span id (the span that called it).
- A **collector** is a service that receives finished spans from everyone.

**How the id travels.** The gateway gets a checkout request, creates trace id `4bf9` and its own span `s1`. When it calls the orders service, it adds a header:

```
traceparent: trace=4bf9, parent=s1      (simplified)
```

Orders reads the header and starts span `s2` with parent `s1`. When orders calls payments, it sends `trace=4bf9, parent=s2`, and so on. This passing-along is called **context propagation**. Every span ends up with the same trace id and a link to its caller.

**Building the picture.** Each service sends its finished spans to the collector in the background, so the request is not slowed down. The collector groups spans by trace id and uses the parent links to rebuild the tree, drawn as a **waterfall**:

```
gateway    s1 |================================| 3.2 s
orders     s2  |==============================|  3.0 s
payments   s4       |========================|   2.4 s
bank call  s5        |======================|    2.2 s
```

**Finding the slow hop.** Outer spans are long only because they wait for their children. Look at each span's **self time**: its duration minus its children's. Here the bank call has 2.2 s of its own; that is the slow hop. Then read its logs, searched by trace id.

**What goes wrong.** If one service does not forward the header, every span after it gets a new trace id, and the request falls apart into two traces. Tracing libraries that wrap your HTTP client and server forward it automatically. Tracing every request also costs storage, so systems keep a **sample**: a fraction chosen up front, or the slow and failed traces chosen after they finish.

(Times are illustrative.)

> The first service creates a trace id; every call passes it plus the caller's span id in a header. Services report spans to a collector, which rebuilds the waterfall; the span with the largest self time is the slow hop.
