"Design a VPC for a web app with a database" is a classic interview question. The answer is a repeatable pattern: **three tiers of subnets, copied into every Availability Zone (AZ)**, so that losing one data centre does not take the app down.

**Step 1: pick the address range.** Give the VPC a large CIDR block such as `10.0.0.0/16`, which holds 65,536 addresses. It must **not overlap** your office network or any other VPC you may connect later, because overlapping ranges cannot be routed to each other. Leave spare blocks for growth: splitting the /16 into sixteen /20 subnets of 4,096 addresses uses nine and keeps seven free.

**Step 2: three tiers per AZ.**
- **Public subnets** hold only what must face the internet: the load balancer and the NAT gateways. Their route table sends `0.0.0.0/0` to the internet gateway.
- **Private app subnets** hold the servers or containers. They have no public addresses; outbound calls (updates, third-party APIs) go through a NAT gateway.
- **Private data subnets** hold the database. Their route table has no internet route at all.

```text
            AZ a          AZ b          AZ c
public      LB + NAT      LB + NAT      LB + NAT
app         servers       servers       servers
data        DB primary    DB standby    (spare)
```

**Step 3: one NAT gateway per AZ.** Each app subnet routes to the NAT in its own AZ. With a single shared NAT, an outage in its AZ would cut off outbound traffic for every AZ, and cross-AZ traffic also costs extra.

**Step 4: add endpoints.** Attach free gateway endpoints for S3 and DynamoDB to the private route tables, so that traffic skips the NAT.

**Step 5: chain the security groups.** The load balancer's group allows HTTPS from anywhere. The app group allows traffic only from the load balancer's group. The database group allows its port only from the app group. Network ACLs (subnet-level rules) can add a coarse second layer.

**Trade-off.** Three NAT gateways cost more than one. Development environments often accept one NAT and two AZs; production pays for the resilience.

> I'd use a /16 that doesn't overlap other networks, three AZs, and public, app and data subnets in each. Load balancer and one NAT per AZ go public, app servers and the database stay private, security groups only allow the tier above, and gateway endpoints carry S3 traffic.
