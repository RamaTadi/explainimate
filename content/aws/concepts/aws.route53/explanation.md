**Route 53** is AWS's **DNS** service: the phone book that turns a name like `shop.example.com` into the IP address (the network address of a machine) a browser must connect to.

Why care: "What is Route 53?" and "A vs CNAME vs alias?" are standard fresher questions, and every site you put on AWS needs its name pointed somewhere.

**Hosted zone.** You create a **hosted zone** for your domain, `example.com`. It is a container of **records**, each one saying "this name, this type, this value". A **public** hosted zone answers anyone on the internet; a **private** hosted zone answers only inside your own AWS networks. When you buy the domain, you tell the registrar (the company that sold you the name) to send lookups to the hosted zone's **name servers**, listed in its NS records.

**The three records you must know.**

1. **A record**: name → IPv4 address. `api.example.com → 203.0.113.10`. Fast, but you must update it whenever the address changes.
2. **CNAME record** (canonical name): name → *another name*. `www.example.com → example.com`. The resolver then looks up the second name too. A CNAME is **not allowed on the bare domain** (`example.com` itself, called the **zone apex**), because the apex must also hold the zone's own NS records and a CNAME cannot sit beside other records.
3. **Alias record**: a Route 53 feature. The name points at an **AWS resource**: a load balancer, a CloudFront distribution, an S3 website, another record. Route 53 looks up that resource's **current** IP addresses itself and answers with them, as if it were an A record.

**Why alias matters.** A load balancer's IP addresses change over time, so you cannot safely hard-code them in an A record, and the apex cannot use a CNAME. Alias solves both: it works at `example.com`, it follows the resource's address changes automatically, and the browser gets its answer in one lookup.

**TTL** (time to live) on each record says how long resolvers may cache the answer. A short TTL makes changes take effect sooner; a long one means fewer lookups.

> Route 53 is AWS's DNS. A hosted zone holds a domain's records: A maps a name to an IP, CNAME maps a name to another name but not at the apex, and alias points any name, including the apex, at an AWS resource and returns its current IPs.
