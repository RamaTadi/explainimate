**Global Accelerator** gets users' traffic onto AWS's private worldwide network as close to them as possible, then carries it to the nearest **healthy** copy of your app. It speeds up and protects the *path*; it does not store anything.

Why care: "Global Accelerator vs CloudFront?" is a common mid-level question. Both use AWS edge locations, so they are easy to confuse.

**The problem.** Your multiplayer game runs in US East and Europe. Players connect over UDP (a fast, no-handshake protocol games and calls use). Nothing here can be cached: every packet is live. Over the public internet, packets cross many networks, so delay is long and jumpy. And if US East fails, a DNS change helps slowly, because resolvers and clients keep the old answer until its TTL runs out.

**How Global Accelerator works.**

1. You get **two static IP addresses**. They are **anycast**: the same addresses are announced from every AWS edge location, so the internet delivers a user's packets to the **nearest** edge.
2. From that edge, the traffic rides AWS's **backbone** (its private global network) instead of the bumpy public internet.
3. It arrives at the nearest **healthy endpoint**: a load balancer or server in one of your regions. Global Accelerator health-checks the endpoints itself.
4. If a region fails, traffic moves to the next one **within seconds**. The IP addresses never change, so there is no DNS cache to wait for, and customers that allow-list your IPs in their firewalls need no update.

**CloudFront is different.** CloudFront is a **cache** for **HTTP** content: the edge keeps copies of files and answers from there, often without contacting your origin at all. Global Accelerator never answers anything itself; every packet goes to your endpoint. It works for any **TCP or UDP** traffic, not only web requests.

**When to pick which.**

- Website, images, video, APIs over HTTP(S): **CloudFront** (caching, plus a faster path for uncached requests).
- Games, voice and video calls, device protocols, non-HTTP traffic, or a need for **fixed IPs** and fast cross-region failover: **Global Accelerator**.

> Global Accelerator gives two static anycast IPs; users enter AWS's backbone at the nearest edge and are routed to the nearest healthy regional endpoint, for any TCP or UDP traffic, failing over in seconds without DNS changes. CloudFront caches HTTP content at the edge; Global Accelerator caches nothing and speeds up the path.
