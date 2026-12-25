A **VPC** (Virtual Private Cloud) is your own private network inside one AWS Region. Your servers live in it, separated from every other customer's.

**Why care:** every server, database and container you run on AWS sits in some VPC. Its address range and its doors decide what can talk to what.

**The smallest example.** You create a VPC and give it an address range in CIDR form (a base address plus how many leading bits are fixed):

```text
VPC range:   10.0.0.0/16
fixed part:  10.0         (16 bits)
free part:   .x.x         (16 bits) -> 2^16 = 65,536 addresses
first..last: 10.0.0.0 .. 10.0.255.255
```

A server you launch in this VPC gets a private address from that range, say `10.0.3.7`. Another server in the same VPC can reach it at that address.

**Why it works this way.** AWS runs many customers on shared hardware. A VPC is a *virtual* network: AWS tags and filters traffic so that only resources in your VPC see each other. Three facts follow:

- **You pick the range.** Use a private range, one the public internet never routes (`10.x`, `172.16–31.x` or `192.168.x`). The range can't overlap with networks you may later connect to.
- **It is regional.** One VPC spans every Availability Zone (separate data-centre group) in its Region. You later split it into smaller pieces called subnets, each in one zone.
- **It is closed by default.** A VPC you create has no path to the internet or to other VPCs. You open doors on purpose, for example an internet gateway or a peering link.

Every Region also has a ready-made **default VPC** with internet access already set up, so beginners can launch a server at once. Real systems usually create their own VPC so they control the range and the doors.

**Rule of thumb:** pick a range big enough for growth, such as a `/16`, and one that doesn't clash with your office network or other VPCs.

> A VPC is a logically isolated virtual network in one Region. You give it a private CIDR range such as 10.0.0.0/16, resources get addresses from it, it spans all AZs, and nothing gets in or out until you add a gateway.
