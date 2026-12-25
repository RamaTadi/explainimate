A **security group** is a firewall that AWS wraps around each resource, such as a server or a database. It decides which traffic may reach that resource and which may leave it.

**Why care:** it is the main firewall in AWS. "Are security groups stateful?" is a classic interview question.

**The smallest example.** A web server's security group:

```text
inbound   port 443 (HTTPS)   from 0.0.0.0/0   (anyone)
outbound  (none)
```

- A user connects to port 443: a rule allows it, so it gets in.
- A stranger tries port 22 (SSH, remote login): no rule allows it, so it is dropped.
- The web page goes back to the user, even with **no outbound rules**.

**How it works.**

- **Allow rules only.** Each rule names a port and a source. Anything not allowed is denied. There are no deny rules.
- **No order.** All rules are checked; any match allows the packet.
- **Stateful.** The group remembers each connection it lets in. Reply packets for that connection are allowed back out automatically. Outbound rules only matter for **new** connections the server starts itself, such as calling an outside API.

A new security group allows no inbound traffic and all outbound traffic.

**Groups can name groups.** A database's group can say "allow port 5432 from `web-sg`". Every server in the web servers' group gets in, even as servers are added or replaced. A batch job outside `web-sg` does not. This is cleaner than listing addresses.

**Rule of thumb:** open only the ports you need, to the narrowest source. Chain the tiers: load balancer group → web group → database group. Because a security group can only allow, blocking one bad address needs a tool with deny rules, such as a network ACL.

> A security group is a stateful, allow-only firewall attached to each resource. Inbound is denied unless a rule allows it, replies to allowed connections flow back automatically, and rules can reference other security groups.
