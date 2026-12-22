**Load shedding** means an overloaded server deliberately rejects some requests, early and cheaply, so that the rest still succeed. It is like a crowded restaurant turning people away at the door so the seated guests still get their food.

Why care: "what do you do when your service is overloaded?" is a common mid-level interview question, and the intuitive answer, "accept everything and catch up", is wrong.

**What goes wrong without it.** Say a server can finish 100 requests per second (illustrative numbers), and a spike sends 150. The extra 50 per second wait in a **queue**, a waiting line. The line grows every second, so every request waits longer. Soon the wait is longer than the client's **timeout**, the time it is willing to wait. Clients give up, often retry, and add even more load. Worst of all, the server still processes requests whose clients already left. It is busy all the time, yet almost nothing useful comes out, even for checkout.

**With load shedding.** The server checks how loaded it is *before* doing real work. Above a limit, it rejects the request right away, for example with `503 Service Unavailable` and a `Retry-After` header that says when to try again. A rejection costs almost nothing, so the requests it keeps finish on time.

**What to shed first.** Give requests a priority:

- **Sheddable**: analytics, prefetching, background jobs. Drop these first.
- **Normal**: browsing, search.
- **Critical**: login, checkout, payments. Protect these until last.

Also drop any request whose deadline has already passed: its client is gone.

**How to know you are overloaded.** Measure load at the server: the number of requests in progress, or how long requests have waited in the queue. A fixed per-client limit is not enough, because the overload can come from many well-behaved clients at once.

Load shedding is different from **rate limiting**. Rate limiting caps each client. Load shedding protects the whole server when total demand is higher than its capacity.

> When overloaded, I reject some requests early and cheaply, with a fast 503, instead of letting a queue grow until everything times out. I measure load at the server, shed low-priority traffic like analytics first, and protect critical paths like checkout.
