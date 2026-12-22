**DNS resolution** is the walk that turns a name like `www.example.com` into an IP address. Your device asks one helper, the **resolver**, and the resolver asks a chain of servers, top-down, until one of them knows the answer. Then everyone along the way remembers it for a while.

Why care: "walk me through DNS resolution" is part of every "what happens when you type a URL" answer, and caching explains why a changed record is not seen everywhere at once.

**The walk, step by step**

1. The browser and the operating system check their own caches. Nothing there.
2. Your device sends a **recursive query** to a resolver, usually run by your internet provider, your company or a public service. Recursive means "do all the work and give me the final answer".
3. The resolver asks a **root server**. The root does not know the address, but replies with a **referral**: "ask the `.com` servers".
4. The resolver asks a `.com` **TLD** server (top-level domain: the last part of a name, like `.com` or `.org`). Another referral: "ask example.com's name servers".
5. The resolver asks the **authoritative server**, the one that holds example.com's records. It answers: `A 203.0.113.10, TTL 300`.

Steps 3 to 5 are **iterative queries**: each server answers with what it knows, a referral or the answer, and the resolver does the walking itself.

**TTL and caching**

Every answer carries a **TTL** (time to live): how many seconds it may be reused. The resolver returns the address to the browser and caches it, plus the referrals, so it can skip the root next time. For the next 300 seconds, anyone asking that resolver for `www.example.com` is answered from cache, without contacting a single other server.

When the TTL runs out, the entry is dropped and the next lookup walks again.

**The consequence: changes are not instant**

DNS has no "push". If you move your site to a new IP, caches keep handing out the old one until their TTL expires. The rule of thumb: lower the TTL a day before a planned move, make the change, then raise it again.

> The device sends one recursive query to a resolver; on a cache miss the resolver iteratively asks root, then the TLD, then the authoritative server. Every answer is cached for its TTL, which is why repeat lookups are fast and record changes spread slowly.
