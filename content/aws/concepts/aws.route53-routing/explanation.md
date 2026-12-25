A **routing policy** tells Route 53 how to choose the answer when one name has several possible targets. The same question, "where is `app.example.com`?", can get a different answer for each user.

Why care: "Latency vs geolocation routing?" and "How do you fail over with Route 53?" are common interview questions, and they are how one name serves users across several **regions** (separate AWS locations around the world).

**The policies.**

- **Simple**: one record, the same answer for everyone. No health checks.
- **Weighted**: several records with weights, for example 90 and 10. About 90% of answers point at the first target and 10% at the second. Used for **canary releases** (send a small share of users to a new version first) and gradual migrations.
- **Latency**: Route 53 keeps measurements of how fast each region answers users from each part of the world, and returns the region that is **fastest for this user**. Used for speed.
- **Geolocation**: answers by **where the user is**: a country or continent. Used for rules such as "European users must be served from Europe" or a local-language site. It is not about speed, so it needs a **default** record for places with no rule.
- **Failover**: a **primary** and a **secondary** record. A **health check** (Route 53 sending regular test requests to the endpoint) watches the primary. While it is healthy, everyone gets the primary; when it fails, Route 53 answers with the secondary.

Health checks can be attached to weighted and latency records too, so an unhealthy target simply stops being returned.

**The catch: DNS caching.** Each answer carries a **TTL** (time to live). Resolvers and browsers that already hold the old answer keep using it until the TTL runs out, so failover is not instant. Keep TTLs short (tens of seconds) on records you may need to switch, at the cost of more lookups.

**Latency vs geolocation.** Latency picks the fastest region, whatever country you are in. Geolocation picks by country, even if another region would be faster. Choose latency for performance, geolocation for law, licensing or language.

> A routing policy chooses the DNS answer per query: simple for one target, weighted to split traffic, latency for the fastest region, geolocation by the user's location, and failover to a standby when a health check fails. Failover speed is limited by the record's TTL.
