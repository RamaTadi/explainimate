A **subnet** is a slice of your VPC's address range, and it lives in exactly **one Availability Zone** (AZ: one of the Region's separate data-centre groups). Every server you launch goes into a subnet.

**Why care:** subnets decide two things interviewers always ask about: what the internet can reach, and what survives when a zone fails.

**The smallest example.** A VPC `10.0.0.0/16` spread over two zones, carved into four subnets:

```text
                 AZ a            AZ b
public subnets   10.0.0.0/24     10.0.1.0/24    load balancer
private subnets  10.0.10.0/24    10.0.11.0/24   app servers, database
```

A server launched into `10.0.10.0/24` gets an address like `10.0.10.25` and runs in AZ a.

**Public vs private.** This is not a setting you tick on the subnet. It depends on where the subnet's traffic can go:

- A **public subnet** has a route to the internet through an internet gateway, the VPC's door to the internet. Things that must be reached from outside, like a load balancer, live here.
- A **private subnet** has no such route. Nothing on the internet can even address a connection to it. Databases and internal servers live here.

Later concepts show the routing table that makes this work.

**Why one subnet per zone.** A subnet can't stretch across two zones, because each zone is a separate physical site. If AZ a loses power, everything in its subnets stops. So you build the same pair of subnets in each zone and run copies of your servers in both. When one zone fails, the copies in the other keep serving.

**Rules of thumb**

- One public and one private subnet per tier per AZ, in at least two AZs.
- Put only what must face the internet in public subnets; everything else goes private.

> A subnet is a range of the VPC's addresses in exactly one AZ. It is public if its route table sends internet traffic to an internet gateway, private if not. For high availability, create one subnet per tier in each AZ.
