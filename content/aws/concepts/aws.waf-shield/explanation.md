Two different kinds of trouble hit a public app: **bad requests**, one carefully crafted request at a time, and **floods**, an enormous volume of traffic meant to knock you over. AWS has a tool for each: **WAF** filters bad requests, **Shield** absorbs floods.

Why care: "WAF vs Shield?" is a common interview question, and mixing them up is the usual mistake.

**WAF (web application firewall).** WAF reads each **HTTP request** (its path, query string, headers, body, source IP) and checks it against a **web ACL**, an ordered list of rules. Each rule has an action: allow, block, count (just log it), or show a CAPTCHA. Typical rules:

- **Managed rule groups** maintained by AWS, for example "block requests that look like SQL injection" (sneaking database commands into an input, like `id=1' OR '1'='1`).
- **IP sets**: block or allow lists of addresses.
- **Geo match**: block or allow by country.
- **Rate-based rules**: block any single IP that sends more than a set number of requests in five minutes, which stops scrapers and small HTTP floods.

You attach a web ACL to CloudFront, an Application Load Balancer, or API Gateway. On CloudFront, rules run at the edge, so blocked requests never reach your servers.

**Shield.** A **DDoS** (distributed denial of service) attack uses thousands of machines to send junk at you, often at the network level, below HTTP: half-opened connections or huge bursts of UDP packets.

- **Shield Standard** is on for every AWS customer automatically and at no cost. It absorbs common network-level floods at AWS's edge, especially in front of CloudFront and Route 53.
- **Shield Advanced** is a paid subscription for important apps: better detection, a 24/7 AWS response team during attacks, and credits for the extra scaling an attack forces on you.

**How they fit.** Shield handles the **volume** at the network level; WAF judges **content** at the HTTP level. A flood made of valid-looking HTTP requests reaches the HTTP level, so it needs a WAF rate-based rule, with Shield Advanced as extra help. Most setups put both in front of CloudFront.

> WAF is an HTTP-level firewall: a web ACL of rules (managed SQL-injection rules, IP lists, geo, rate limits) that blocks bad requests at CloudFront, the ALB or API Gateway. Shield is DDoS protection: Standard is automatic and free against network floods, Advanced adds paid response and cost protection.
