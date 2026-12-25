A classic surprise: you connect a Lambda function to your VPC so it can reach a private database, and suddenly its calls to an outside API hang until they time out.

**Where Lambda runs by default.** Without VPC settings, your function runs in a network that AWS manages. It can reach the internet and public AWS services, but it cannot reach anything in your VPC's private subnets, such as an RDS database.

**What attaching to a VPC does.** You choose subnets and a security group. Lambda then places **network interfaces** (virtual network cards) in those subnets, and the function's traffic flows from them. Now it can talk to the database, because it is inside the same private network.

**Why the internet disappears.** Those network interfaces never get a **public IP address**. Traffic to the internet must leave through a route the subnet provides:
- In a **private subnet**, the route table only knows the VPC's own addresses, so internet traffic has nowhere to go.
- Moving the function to a **public subnet** does not help. The route to the internet gateway exists, but without a public IP the replies cannot come back.

**The fix**
- Put the function in **private subnets** whose route table sends all other traffic to a **NAT gateway** in a public subnet. The NAT gateway uses its own public IP to reach the internet and passes the replies back.

```text
private subnet route table
10.0.0.0/16  -> local          (the VPC itself)
0.0.0.0/0    -> NAT gateway    (everything else)
```

- For AWS services such as S3 or DynamoDB, add **VPC endpoints**: a private path to the service that needs no NAT gateway and avoids its data charges.

**Rules of thumb**
- Attach a function to a VPC only if it needs private resources.
- Give it subnets in at least two Availability Zones, so it keeps running if one zone fails.
- Use the security group to allow only the ports it needs, such as the database port.

> A Lambda attached to a VPC gets network interfaces in my subnets, so it reaches private resources, but those interfaces have no public IP, so it loses the internet. I put it in private subnets routed through a NAT gateway, and use VPC endpoints for AWS services.
