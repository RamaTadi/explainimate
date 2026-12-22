When a server can't keep up, you need more capacity. There are only two basic ways to get it: make the machine **bigger**, or add **more** machines.

**Vertical scaling (scale up): a bigger machine.** Move the app to a server with more CPU cores, more memory and faster disks.
- **Simple.** The code doesn't change, and there is still one machine to run and watch.
- **It hits a ceiling.** There is a largest machine you can buy or rent. Near the top, price grows much faster than capacity.
- **Still one machine.** If it fails, everything is down. Swapping in a bigger one often means downtime too.

**Horizontal scaling (scale out): more machines.** Run several copies of the app on ordinary servers of the same size and spread the requests across them.
- **Nearly no ceiling.** Need more capacity? Add another server. Each one is cheap.
- **Survives failures.** If one of five servers dies, the other four keep serving.
- **More moving parts.** Something must spread the requests, usually a **load balancer**: a component that receives every request and forwards it to one of the servers. The servers must also be **stateless**: no user data kept only in one server's memory, so any server can answer any request. Data shared across machines is harder to keep consistent.

```text
                vertical (up)          horizontal (out)
capacity        limited by one box     add boxes as needed
one failure     everything down        others keep serving
complexity      low                    load balancer, stateless servers
```

**What teams actually do.** Scale up first while it is cheap and simple. Scale the web servers out early, because they are easy to make stateless. Databases usually scale up for a long time, because splitting data across machines is hard; later they add copies and then split the data.

**The interview angle.** "Why not just buy a bigger machine?" is a trap with a good answer: you can, for a while. Say what you would do first, then name the ceiling, the cost curve and the single machine that takes everything down when it fails.

> Vertical scaling buys a bigger machine: simple, but limited, pricey at the top and still one point of failure. Horizontal scaling adds more machines: nearly unlimited and fault-tolerant, but it needs a load balancer and stateless servers. Scale up first, then out.
