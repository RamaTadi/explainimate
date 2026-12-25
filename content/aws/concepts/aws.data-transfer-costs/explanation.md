On AWS you pay for **moving data**, and the price depends on **where** it moves. The same gigabyte (GB) can be free on one path and the biggest line on your bill on another.

Why care: "Why is my NAT gateway bill so high?" is a classic senior question. Data transfer is the most common surprise in AWS bills.

The cost map, cheapest to most expensive (exact prices vary by region and change):

```
internet → AWS (inbound)                 free
same AZ, private addresses               free
AZ-a ↔ AZ-b                              $   charged in each direction
private server → NAT gateway → anywhere  $$  per-GB processing fee, plus transfer
AWS → internet (egress)                  $$$ usually the most per GB
```

- An **AZ** (Availability Zone) is a separate data centre in a region. Chatty services or database replication across AZs pay for every GB, both ways.
- A **NAT gateway** lets servers in private subnets reach out to the internet and to AWS services. It charges for **every GB it processes**, on top of transfer. If the NAT sits in another AZ, you pay the cross-AZ charge too.

The classic surprise: private servers download terabytes from **S3** through the NAT gateway. S3 is in the same region, yet every GB pays the NAT fee.

**Finding it.** In Cost Explorer, group the bill by usage type to see which category grew. Then use **VPC Flow Logs**, records of who sent traffic to whom, to find the sources.

**Fixing it:**

- Add an **S3 gateway endpoint** (DynamoDB has one too): a route that sends that traffic straight to the service, skipping the NAT, with no per-GB charge.
- Run **one NAT gateway per AZ**, so traffic never crosses AZs to reach it.
- Keep chatty service-to-service traffic **within one AZ** where availability allows.
- Serve users through **CloudFront**, which caches content near them and is usually cheaper for outbound data.

> Same-AZ and inbound traffic are free, cross-AZ is charged each way, NAT adds a per-GB fee, and internet egress costs most. I find the flows with Cost Explorer and Flow Logs, then add gateway endpoints, a NAT per AZ, AZ-local routing and CloudFront.
