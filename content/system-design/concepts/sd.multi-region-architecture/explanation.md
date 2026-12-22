A cloud **region** is a group of data centres in one geographic area, such as US-East or EU-West. A **multi-region architecture** runs a full copy of the service in two or more regions, so that losing a whole region does not stop it.

Why care: whole regions do fail, for example after a power or network problem. "How would you survive a region outage?" is a senior interview question.

**Routing: send users to a healthy region.** **DNS** (the Domain Name System, which turns a name like `shop.com` into an address) can answer differently depending on where the user is. US users get the US region, European users the EU one. DNS also runs **health checks**. When a region stops answering, DNS stops handing out its address and every user goes to the survivor.

**Data: the hard part.** Both regions need the data. A common setup keeps the **primary** database in one region and a **replica** in the other, and each region reads locally. Copying across an ocean takes time, so replication is usually **asynchronous**: the primary confirms a write first and copies it a moment later. If writes waited for the other region, every write would be slow.

**When the US region fails:**

1. Health checks fail, and DNS sends all users to the EU region.
2. The EU replica is **promoted** to primary, so it accepts writes.
3. The last few seconds of writes that had not reached the EU are **lost**, or must be recovered later.

That is the price of asynchronous replication: a small data loss on failover. Synchronous replication avoids it but adds the cross-region delay to every write.

**Capacity.** The EU region now carries everyone. So each region must have room for the other's traffic, or be able to scale up fast. Two regions roughly double the cost.

**Practice.** Fail over on purpose, regularly; an untested design is a guess.

Rule of thumb: decide up front how much data you may lose and how long failover may take, then pick asynchronous or synchronous copying to match.

> I'd run the service in two regions with DNS geographic routing and health checks, a primary database in one and an asynchronous replica in the other, and enough capacity in each to carry all traffic. On failover I promote the replica, accepting a few seconds of lost writes, and I practise it regularly.
