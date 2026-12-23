Planning a VPC's CIDR range means choosing its address block once, then slicing it into **subnets**: smaller ranges, each holding one group of servers.

**Why care:** the main range can't be changed after you create the VPC, and a range that clashes with another network blocks you from ever connecting the two.

**The smallest example.** A `/N` fixes the first N of the 32 address bits; the rest are free.

```text
VPC     10.0.0.0/16   16 free bits -> 2^16 = 65,536 addresses
subnet  10.0.1.0/24    8 free bits -> 2^8  = 256 addresses
a /16 holds 65,536 / 256 = 256 subnets of size /24
```

**AWS keeps five addresses in every subnet**: the first four and the last. In `10.0.1.0/24` those are `.0` (the network itself), `.1` (the VPC router), `.2` (the DNS server, which turns names into addresses), `.3` (kept for later) and `.255`. So a `/24` gives **251** usable addresses.

**A typical plan** for three Availability Zones (AZs, separate data-centre groups):

```text
public  subnets  10.0.0.0/24   10.0.1.0/24   10.0.2.0/24
private subnets  10.0.10.0/24  10.0.11.0/24  10.0.12.0/24
free             250 more /24 blocks for tiers you add later
```

The gaps are deliberate. A new database tier can take `10.0.20.0/24` to `10.0.22.0/24` later without renumbering anything.

**Why overlap matters.** Routing works by destination address. If your VPC and your office network both use `10.0.0.0/16`, a packet for `10.0.5.9` could mean either. So AWS refuses to connect overlapping VPCs, and VPN routes clash. Give every network its own block: production `10.0.0.0/16`, staging `10.1.0.0/16`, office `172.16.0.0/16`.

**Rules of thumb**

- Choose generously. A `/16` is the largest range AWS allows for one VPC, and a common default.
- Keep a written address plan so no two networks ever overlap.
- Leave gaps between tiers so growth fits.

> A 10.0.0.0/16 VPC has 65,536 addresses, carved into subnets such as /24s with 251 usable each, because AWS reserves five. Size it for growth, leave gaps, and never overlap a network you might peer or connect to.
