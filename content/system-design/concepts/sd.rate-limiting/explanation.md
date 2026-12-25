**Rate limiting** caps how many requests a client may make in a period of time, for example 10 requests per second per API key. Requests within the limit are served; extra ones are refused quickly.

Why care: "what is rate limiting and why do it?" and "where would you put it?" are common interview questions.

**The problem.** Client A runs a buggy script that sends 50 requests a second. Client B sends 2. Without a limit, the server tries to answer everything, gets overloaded, and B's requests slow down or fail too.

**With a limiter.** A rate limiter counts requests per client, identified by an **API key** (a token that identifies the caller) or an IP address. When A goes over its limit, the extra requests are rejected immediately:

```
HTTP/1.1 429 Too Many Requests
Retry-After: 1
```

`429` is the status code for "too many requests", and `Retry-After` tells the client how many seconds to wait. B is counted separately and is far under its limit, so its requests pass. Rejecting is cheap, so the server stays healthy.

**Why limit.**
- **Protect capacity**: a loop bug or traffic spike cannot overload the system.
- **Stop abuse**: password guessing, scraping, spam.
- **Fairness**: one big customer cannot starve the others.
- **Plans and cost**: a free tier gets fewer calls than a paid one.

**Where to put it.** Usually at the **edge**: the reverse proxy or API gateway that every request passes through first, so excess traffic is dropped before it costs anything. If several proxies run side by side, they must share their counts, usually in a fast shared store. Otherwise each proxy allows the full limit and the real limit is multiplied.

**What to limit by.** Per user or API key for fair shares and plans, per IP address for visitors who are not logged in, and per endpoint, with stricter limits on sensitive ones such as login.

**On the client side**, a 429 means slow down: wait for `Retry-After` and back off instead of retrying at once.

> Rate limiting caps requests per client per time window. Requests over the limit get a 429 with Retry-After. I enforce it at the edge, in the gateway, with counts shared across instances, keyed by user, IP or endpoint, to protect capacity, stop abuse and keep usage fair.
