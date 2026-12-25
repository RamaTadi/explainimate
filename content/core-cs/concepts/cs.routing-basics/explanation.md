A **router** is a device that joins networks and moves each packet one step, one **hop**, closer to where it is going.

Why care: "How does a router decide where to send a packet?" is the follow-up to every "what happens when you open a website" answer.

**The routing table.** Every router keeps a list of rows. Each row says: "packets for *this network*, send to *this next hop*". The next hop is a neighbouring router, or the router's own local network. Networks are written in CIDR form, such as `10.1.2.0/24`: the `/24` means "the first 24 bits must match".

Router A's table:

```
destination       next hop
0.0.0.0/0         ISP (default route)
10.1.0.0/16       router B
10.1.2.0/24       router C
192.168.1.0/24    local network
```

**The lookup.** A packet arrives for `10.1.2.7`. The router reads only the destination IP address and checks every row:

- `0.0.0.0/0` matches (zero bits must match, so everything matches).
- `10.1.0.0/16` matches (the first two numbers agree).
- `10.1.2.0/24` matches (the first three agree).

When several rows match, the most specific one wins: the **longest prefix match**. The packet goes to router C. A packet for `10.1.9.4` matches only `/0` and `/16`, so it goes to router B. A packet for `8.8.8.8` matches only the **default route**, the catch-all row that sends unknown traffic to the ISP (internet service provider).

**Hop by hop.** Router A does not know the full path. It hands the packet to C, and C repeats the same lookup with its own table. The route is built one decision at a time.

**Who fills the table?**
- **Static routing:** an administrator types the rows. Simple and predictable, but it does not adapt when a link fails.
- **Dynamic routing:** routers run a **routing protocol**, telling their neighbours which networks they can reach. Routes update by themselves when something breaks.

> A router forwards each packet using only its destination IP: it finds the routing-table rows that match, picks the longest prefix match, and sends it to that row's next hop, with a default route for everything else. Tables are static or learned dynamically from neighbours.
