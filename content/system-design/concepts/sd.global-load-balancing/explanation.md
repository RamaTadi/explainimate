**Geographic routing** sends each user to the data centre closest to them. The usual tool is **geographic DNS**: the same name gets a different answer depending on where the lookup comes from.

Why care: a request that crosses an ocean is slow, every time, in both directions. Running in several regions only helps if users actually reach the near one, and it is also how you survive a whole region failing.

A **data centre** is a building full of servers; a **region** is a geographic area with one or more of them. Say the shop runs in North America, Europe and Asia, each with its own load balancer and servers.

```text
lookup shop.example.com from Paris  -> 198.51.100.20  (Europe)
lookup shop.example.com from Tokyo  -> 203.0.113.30   (Asia)
lookup shop.example.com from Ohio   -> 192.0.2.10     (North America)
```

How it works, in two levels:

1. **DNS picks the region.** The DNS service sees roughly where the lookup comes from, usually from the address of the user's DNS resolver, and returns the address of the nearest region.
2. **A load balancer picks the server.** Inside that region, the regional load balancer spreads requests over its servers as usual.

**Failover.** The DNS service also health-checks each region. If Europe stops answering, it stops handing out Europe's address, and new lookups from Paris get North America instead: slower, but working.

**The catch: caching.** DNS answers are cached by browsers and resolvers for their **TTL** (time to live), a number of seconds set on the record. Users who looked up the name just before the failure keep trying Europe until their cached answer expires. A short TTL, such as 60 seconds, makes failover quicker but means more lookups.

Another approach is **anycast**: every region announces the same IP address, and the internet's routing delivers each user's packets to the nearest one. It fails over without waiting for DNS caches, but needs control over network routing, so it is mostly used by large providers.

> Run the service in several regions and use geographic DNS, which answers each lookup with the nearest healthy region's address; a load balancer in that region picks the server. Keep TTLs short so a failed region is bypassed quickly.
