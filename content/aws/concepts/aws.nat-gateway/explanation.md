A **NAT gateway** lets servers in a private subnet reach out to the internet, while nothing on the internet can reach in to them. NAT means network address translation: rewriting a packet's address on the way through.

**Why care:** your private app servers still need to download updates and call outside APIs. Making them public would expose them. A NAT gateway gives them a one-way door.

**The smallest example.** Two subnets, two route tables:

```text
private subnet  (app server 10.0.10.25)   0.0.0.0/0 -> nat-1
public subnet   (NAT gateway, public IP)  0.0.0.0/0 -> igw-1
```

The app server sends a request to the internet:

```text
app server  src 10.0.10.25         -> NAT gateway
NAT gateway src 203.0.113.50 (its own public IP), notes the pair -> IGW -> internet
reply to 203.0.113.50 -> NAT looks up its table -> back to 10.0.10.25
```

**Why it is one-way.** The NAT gateway keeps a **translation table**: for each connection a private server starts, it records which private address and port it stood in for. A reply matches an entry and is forwarded back. A brand-new connection from the internet matches **no** entry, so it is dropped. The private server has no public address of its own, so there is nothing else to aim at.

**Why it sits in a public subnet.** The NAT gateway must reach the internet itself. Its subnet routes `0.0.0.0/0` to the internet gateway (IGW), which carries the last hop. So the path is: private server → NAT gateway → IGW → internet.

**NAT gateway vs internet gateway**

- IGW: a two-way door for servers with public IPs.
- NAT gateway: a one-way, outbound-only door for private servers; it uses the IGW itself.

**Rule of thumb:** a NAT gateway lives in one Availability Zone (AZ). If that zone fails, private subnets pointing at it lose the internet. Put **one per AZ** and route each private subnet to its own zone's NAT. It is managed and scales by itself, but you pay per hour and per gigabyte, so big flows to AWS services often take cheaper private paths instead.

> A NAT gateway sits in a public subnet with an Elastic IP and lets private-subnet servers start outbound connections, while blocking connections started from the internet. It reaches the internet through the IGW; use one per AZ.
