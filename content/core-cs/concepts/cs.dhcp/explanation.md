**DHCP** (Dynamic Host Configuration Protocol) gives a device its network settings automatically the moment it joins a network. Nobody types in an IP address.

Why care: "How does a device get an IP address?" is a standard networking question, and DHCP is the first thing that happens when a laptop joins Wi-Fi.

**What the device needs.** Four settings:

- an **IP address**, its own address on this network;
- a **subnet mask**, which says which addresses are local;
- a **gateway**, the router that carries everything else out;
- a **DNS server**, which turns names into IP addresses.

**The four messages (DORA).** A new laptop joins the network with no address at all.

1. **Discover.** It does not know any address, so it **broadcasts**: it sends one message to every device on the local network, asking "is there a DHCP server?". Other devices ignore it.
2. **Offer.** The DHCP server, usually the home router, picks a free address from its pool, say `192.168.1.23`, and offers it.
3. **Request.** The laptop broadcasts "I take 192.168.1.23". Broadcasting lets any other DHCP server know its own offer was not chosen.
4. **Acknowledge.** The server confirms, and the laptop configures itself:

```
IP address    192.168.1.23
subnet mask   255.255.255.0
gateway       192.168.1.1
DNS server    192.168.1.1
```

**A lease, not a gift.** The address is lent for a time, the **lease** (for example one day). While the laptop stays connected it renews the lease well before it runs out. When the laptop leaves, the lease expires and the address returns to the pool for the next device. That is why your phone may get a different address tomorrow. Machines that must keep one address, like a printer or a server, get a fixed address or a DHCP reservation.

> DHCP configures a joining device automatically: it broadcasts Discover, the server Offers a free address, the device Requests it and the server Acknowledges, handing out IP, mask, gateway and DNS on a renewable lease.
