**NAT** (network address translation) lets many devices with private IP addresses share one public IP address. Your home router does it all day.

Why care: "What is NAT and how does a home router share one public IP?" is a common networking question, and NAT explains why a laptop at home cannot be reached directly from the internet.

**Private vs public.** Addresses like `192.168.1.10` are **private**: every home reuses the same ranges, so internet routers refuse to carry them. Only the router has a **public** address, such as `203.0.113.5`.

**Going out.** Laptop A opens a connection from port 50000 to a web server. When its packet passes the router:

```
leaves laptop A:   from 192.168.1.10:50000   to 198.51.100.7:443
leaves router:     from 203.0.113.5:40001    to 198.51.100.7:443
```

The router rewrote the **source** to its own public address and a free port, 40001. It writes the pair in its **NAT table**:

```
inside                 outside
192.168.1.10:50000     203.0.113.5:40001
192.168.1.11:50000     203.0.113.5:40002
```

Laptop B also chose port 50000, so the router gives it a different outside port, 40002. Using the **port** as well as the address is what lets many devices share one IP.

**Coming back.** The server sees only `203.0.113.5`. Its reply goes to `203.0.113.5:40002`. The router looks up 40002, finds laptop B, rewrites the **destination** to `192.168.1.11:50000` and forwards it. Every packet is rewritten in both directions.

**The side effect.** A packet that arrives from outside and matches no table entry has nowhere to go, so the router drops it. Devices behind NAT can start connections but cannot be reached from outside, unless you add a fixed entry by hand: **port forwarding**. This dropping feels like a firewall, but NAT exists to save public addresses, not to provide security.

> NAT lets private hosts share one public IP. The router rewrites each outgoing packet's source to its public IP and a unique port, records the mapping, and uses it to rewrite replies back; unmatched inbound packets are dropped.
