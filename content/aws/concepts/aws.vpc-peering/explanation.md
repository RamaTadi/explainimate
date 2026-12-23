**VPC peering** is a private network link between exactly two VPCs, so servers in one can reach servers in the other by private address.

**Why care:** real systems span several VPCs, such as one per team or environment. Interviewers ask how to connect them and, almost always, "is peering transitive?"

**The smallest example.** VPC A is `10.0.0.0/16`, VPC B is `10.1.0.0/16`.

```text
1. A requests a peering link to B; B accepts.     -> pcx-ab
2. A's route table:  10.1.0.0/16  -> pcx-ab
   B's route table:  10.0.0.0/16  -> pcx-ab
3. Firewall rules on both sides allow the traffic.
```

Now a server at `10.0.1.5` can reach a database at `10.1.2.9`. The traffic uses private addresses and stays on AWS's own network, never the public internet. The two VPCs can be in different accounts or even different Regions.

**Two rules.**

- **Ranges must not overlap.** If both VPCs used `10.0.0.0/16`, an address like `10.0.1.5` could mean either side, so AWS refuses the link.
- **Peering is not transitive.** If A peers with B and B peers with C, A still **cannot** reach C through B. A peering link only carries traffic between its own two VPCs, so B never passes A's packets on. For the same reason, A can't use B's internet gateway or NAT gateway.

**Why that matters at scale.** If every VPC must reach every other, you need a direct link for each pair: n × (n − 1) / 2 links. That is 3 for 3 VPCs, 10 for 5, 190 for 20, and each needs routes on both ends. Large setups instead use a central hub, a Transit Gateway, that each VPC connects to once.

**Rule of thumb:** peering is simple and cheap for a few VPCs. Plan non-overlapping ranges from day one, and switch to a hub when the mesh grows.

> VPC peering privately links exactly two VPCs with non-overlapping ranges; both sides add routes. It is not transitive: A–B and B–C don't give A–C, so many VPCs need a full mesh or a Transit Gateway hub.
