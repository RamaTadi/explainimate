A **three-tier web app** splits into a web tier (serves pages), an app tier (business logic) and a data tier (the database). On AWS each tier is spread across two **Availability Zones** (AZs, separate data centres), so losing one AZ doesn't take the app down.

Why care: "Design a highly available web app" is the most common AWS design question. Interviewers want each tier placed, connected and secured, and to hear what happens when an AZ dies.

The design, top to bottom:

```
users → CloudFront (cached static files)
      → public load balancer        public subnets, both AZs
      → web servers, Auto Scaling   private subnets, both AZs
      → internal load balancer      reachable only inside the VPC
      → app servers, Auto Scaling   private subnets, both AZs
      → RDS Multi-AZ database       primary in AZ-a, standby in AZ-b
```

Terms:

- **VPC**: your private network on AWS. A **private subnet** is a part of it with no direct route from the internet.
- **Auto Scaling group** (ASG): keeps the right number of servers running, replaces failed ones, and adds or removes servers as load changes.
- **RDS Multi-AZ**: the database's primary copies every write to a standby in another AZ before confirming it.

**Security groups**, per-resource firewalls, chain the tiers. The load balancer accepts HTTPS from the internet; web servers accept traffic only from the load balancer; app servers only from the internal load balancer; the database only from the app servers. Only the public load balancer is reachable from outside.

When AZ-a fails, health checks steer traffic to AZ-b, the ASGs launch replacement servers there, and RDS promotes the standby under the same database address. Users may see a short pause during the database failover, not an outage.

Scaling sideways works only if servers are **stateless**. Keep sessions and uploads in a shared store such as ElastiCache, DynamoDB or S3, never on one server, so any server can answer any request.

> CloudFront and a public load balancer in front, web and app tiers as Auto Scaling groups in private subnets across two AZs, a Multi-AZ RDS database, and security groups letting each tier talk only to the next. Losing an AZ just shifts traffic.
