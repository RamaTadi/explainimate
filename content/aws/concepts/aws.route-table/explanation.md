A **route table** is a short list of rules that tells the VPC where to send each packet leaving a subnet. Each rule, called a **route**, pairs a destination range with a target: the next hop the packet should go to.

**Why care:** routes, not settings, decide whether a subnet can reach the internet, another VPC or your office. Most "my server can't connect" puzzles end here.

**The smallest example.** A subnet's route table:

```text
destination      target
10.0.0.0/16      local              (anywhere inside this VPC)
0.0.0.0/0        internet gateway   (the VPC's door to the internet)
```

`0.0.0.0/0` has zero fixed bits, so it matches **every** address. It is the "everything else" route, often called the default route.

```text
packet to 10.0.11.5     matches /16 and /0  -> /16 wins -> local
packet to 203.0.113.10  matches only /0     -> internet gateway
```

**How a route is chosen.** The VPC's router compares the packet's destination with every route. If several match, the **most specific** one wins: the route with the longest prefix, so the smallest range. The order the rows are listed in doesn't matter. If nothing matches, the packet is **dropped**.

**Three facts follow:**

- Every subnet uses exactly one route table. If you don't pick one, it uses the VPC's **main** route table.
- Every table has the `local` route for the VPC's range, and you can't remove it. So all subnets in a VPC can always reach each other.
- A subnet with no `0.0.0.0/0` route can't reach the internet: those packets match nothing. That is exactly what a private subnet is.

**Rule of thumb:** to debug connectivity, read the subnet's route table first. Find the most specific route matching the destination and check its target.

> A route table maps destination CIDR ranges to targets for a subnet. The VPC picks the most specific matching route, longest prefix wins; the local route keeps the VPC connected, and no match means the packet is dropped.
