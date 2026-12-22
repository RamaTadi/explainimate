In a system design interview you are judged on **how you reason**, not on reaching one correct diagram. A simple, repeatable order of steps keeps you from rambling or freezing.

**Why care:** the most common failure is jumping straight into drawing servers before knowing what the system must do. The interviewer then sees guesses instead of decisions.

**The order, for a prompt like "design a URL shortener" in about 45 minutes** (times are a rough guide):

```text
1. Clarify requirements   ~5 min   features, users, scale, what matters most
2. Estimate               ~5 min   e.g. 40 new links/s, 4,000 redirects/s
3. API                    ~5 min   POST /links, GET /{code}
4. Data model             ~5 min   code -> long URL
5. High-level design     ~10 min   client, load balancer, app, cache, database
6. Deep dive             ~10 min   the hardest part: unique short codes
7. Trade-offs, wrap-up    ~5 min   bottlenecks, failures, what you'd do next
```

**Why this order works.** Each step feeds the next. Requirements tell you what to build. **Functional requirements** are what the system does, such as "redirect a short link". **Non-functional requirements** are how well it must do it: scale, speed, availability. The estimate turns those into numbers, and the numbers drive choices. Here redirects outnumber new links 100 to 1, so a cache matters. The API and data model pin down the shape of the system before you draw it. The high-level design should work end to end, even if it is simple. Then you go deep where the problem is hardest, because that is where your judgment shows.

**Habits that make it land.**
- Ask before you assume, and say assumptions out loud: "I'll assume 100 million new links a month."
- Keep the first design simple, then improve it. Name a bottleneck before you fix it.
- Check in with the interviewer: "Shall I go deeper on code generation or on caching?"
- **Every choice is a trade-off.** Say what you gain and what you give up.
- Watch the clock. A great deep dive with no end-to-end design still fails.

> I clarify requirements first, then estimate scale, define the API and data model, draw a simple end-to-end design, deep-dive into the hardest part and close with trade-offs, checking in with the interviewer and keeping to time.
