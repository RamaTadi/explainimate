Every device on a network has two addresses. The **MAC address** says *which box gets this next*, on one local link. The **IP address** says *where the data is finally going*, across the whole internet.

Why care: "MAC vs IP address?" is a standard fresher question, and the hop-by-hop answer shows how routers really forward packets.

**MAC address** (media access control):

- The hardware address of a network card, set when it is made: e.g. `3c:22:fb:8a:01:7e`.
- **Flat**: it names a device but says nothing about where it is.
- Used by the **link layer** (Ethernet, Wi-Fi) to deliver a frame across **one hop**.
- Stays the same when you carry the laptop to another network.

**IP address** (Internet Protocol):

- A logical address **given by the network you join**: e.g. `198.51.100.20`.
- **Hierarchical**: a network part and a host part, so routers anywhere can find the network.
- Used by the **internet layer** to get a packet **end to end**.
- Changes when you join a different network.

**One packet, three hops.** Your laptop sends a packet to a server, through two routers. Each frame carries both kinds of address:

| | hop 1 | hop 2 | hop 3 |
|---|---|---|---|
| to MAC | router 1 | router 2 | server |
| from MAC | laptop | router 1 | router 2 |
| from IP | laptop | laptop | laptop |
| to IP | server | server | server |

At each router, the frame is unwrapped. The router reads the destination IP, picks the next hop, and wraps the same packet in a **new frame**: from its own MAC to the next device's MAC. So the **MAC pair is rewritten at every hop**, while the **IP pair stays the same** end to end.

An analogy: the IP address is the address on a parcel; the MAC address is the name of the next courier in the chain.

How does a device learn the next hop's MAC from its IP? A protocol called ARP asks the local network; that is its own lesson.

> A MAC address is the hardware address of a network card, used to deliver frames across one local link. An IP address is a logical, hierarchical address used end to end. Across routers the IPs stay the same, while the MACs are rewritten at every hop.
