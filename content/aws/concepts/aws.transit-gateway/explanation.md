**VPC peering** connects exactly two VPCs, and it is **not transitive**: if A peers with B and B with C, A still cannot reach C. That is fine for two or three VPCs. It breaks down as a company grows.

**The mesh problem.** For every VPC to reach every other, each pair needs its own peering, plus route-table entries on both sides. The count grows fast:

```text
VPCs   peerings needed = n(n-1)/2
   6   15
  20   190
```

Every new VPC means more peerings, and adding the office network means a VPN to every VPC.

**The hub.** A **Transit Gateway** is a router that AWS runs for you inside a region. Each VPC, Site-to-Site VPN or Direct Connect link connects to it once; each connection is called an **attachment**. Traffic from one attachment to another goes through the hub, so routing becomes transitive: 20 VPCs need 20 attachments, not 190 peerings, and the office reaches all of them through one VPN.

**Segmentation with route tables.** The Transit Gateway has its own route tables. You choose which attachments use which table. A common setup puts production VPCs in one table and development VPCs in another, with a shared-services VPC (logging, build tools) reachable from both. A packet from dev to prod finds no route and is dropped. You get one hub without making everything reachable by everything.

**What it costs.**
- An hourly charge per attachment and a **per-gigabyte processing charge** on traffic through it. Peering has no such processing fee, so heavy traffic between two VPCs can be cheaper over a direct peering.
- One extra hop on every packet.
- Address ranges still must not overlap, just as with peering.

**Choosing.** Two or three VPCs that rarely change: peering is simpler and cheaper. Many VPCs, several accounts, or on-premises networks that must reach them all: a Transit Gateway. Hubs in different regions can be peered with each other.

> Peering is point-to-point and non-transitive, so n VPCs need n(n-1)/2 links. A Transit Gateway is a regional hub: each VPC, VPN or Direct Connect attaches once, routing is transitive, and route tables segment environments. The price is a per-GB processing charge and an extra hop.
