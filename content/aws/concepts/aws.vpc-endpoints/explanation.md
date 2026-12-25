An instance in a **private subnet** has no route to the internet. Yet it often needs AWS services such as S3 (object storage), and those live outside your VPC at public addresses. A **VPC endpoint** is a private doorway from your VPC to an AWS service, so the traffic never touches the internet.

**Why care.** Without an endpoint, that traffic goes out through a NAT gateway, which charges for every gigabyte it processes. Missing S3 endpoints are a classic reason for a surprisingly large NAT bill.

**Gateway endpoint (S3 and DynamoDB only).** You create it and attach it to route tables. AWS adds one route: the destination is a **prefix list**, a named list of S3's address ranges, and the target is the endpoint.

```text
destination        target
10.0.0.0/16        local
0.0.0.0/0          nat-gateway
pl-s3 (S3 ranges)  vpce-s3      <- more specific, so S3 traffic goes here
```

The router always picks the most specific matching route, so S3 traffic takes the endpoint and everything else still uses the NAT. Gateway endpoints are free, but only work for traffic that starts in that VPC.

**Interface endpoint (most other services).** AWS places an **ENI** (elastic network interface: a virtual network card) with a private IP, such as `10.0.1.25`, in your subnet. With private DNS turned on, the service's usual name, like the SQS (queue service) address, now resolves to that private IP. Your code does not change; it simply connects to an address inside the VPC, and AWS carries the traffic to the service privately. Interface endpoints cost an hourly fee in each AZ plus a per-GB fee, and they can be reached from peered VPCs and on-premises networks.

**Locking it down.** Both kinds accept an **endpoint policy**, a JSON policy that limits what can pass, such as "only our company's buckets". A bucket policy can also require that requests arrive through a specific endpoint.

**Rule of thumb.** Always add free gateway endpoints for S3 and DynamoDB. Add interface endpoints when private subnets call other services often enough, or when the rules forbid internet paths.

> A VPC endpoint lets private resources reach AWS services without the internet. Gateway endpoints are free route-table entries for S3 and DynamoDB. Interface endpoints put a private IP in your subnet that the service's name resolves to; they cost per hour and per GB.
