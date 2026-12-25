An **internet gateway** (IGW) is the managed door between your VPC and the internet. A subnet becomes **public** only when its route table sends internet traffic to that door.

**Why care:** "what makes a subnet public?" is one of the most common AWS interview questions. The answer is one route, not a setting.

**The smallest example.** A subnet's route table, before and after:

```text
before (private)            after (public)
10.0.0.0/16  local          10.0.0.0/16  local
                            0.0.0.0/0    igw-1   <- the one added route
```

`0.0.0.0/0` matches every address not covered by a more specific route, so "everything else goes to the internet gateway".

**What the gateway does.** You attach one IGW to a VPC. AWS runs it as a redundant, automatically scaled service, so it is never a bottleneck. It has two jobs:

1. **It is a route target.** Route tables point internet-bound traffic at it.
2. **It swaps addresses.** Your server's own address, say `10.0.0.12`, is private, so the internet can't use it. If the server also has a **public IP**, say `203.0.113.25`, the IGW replaces `10.0.0.12` with `203.0.113.25` on outgoing packets. It swaps it back on replies.

**Three things must all be true** for a server to talk to the internet:

- an IGW is attached to the VPC,
- the subnet's route table sends `0.0.0.0/0` to it,
- the server has a public IP, given at launch or as an Elastic IP (a fixed public address you keep).

Attaching the gateway alone changes nothing. A server in a public subnet with no public IP still can't reach the internet: the IGW has no public address to swap in.

**Rule of thumb:** the IGW works in both directions. Anyone on the internet can start a connection to a public-IP server, limited only by its firewall rules. So keep only internet-facing parts, like load balancers, in public subnets.

> An internet gateway connects a VPC to the internet and swaps private addresses for public IPs. A subnet is public exactly when its route table sends 0.0.0.0/0 to the IGW, and its servers also need public IPs.
