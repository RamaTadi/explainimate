A packet from your laptop to a web server keeps its IP addresses end to end, but gets a new outer envelope, with new MAC addresses, at every hop.

Why care: "trace a packet from your laptop to a server" tests whether ARP, switching, routing and NAT fit together in your head.

Every packet has two sets of addresses:

- The **IP header**: source and destination **IP address**, plus ports. It names the two ends of the whole journey.
- The **frame header** around it: source and destination **MAC address**, the hardware address of a network card. It only names the two devices on the current link.

Follow a packet from a laptop at `192.168.1.10` to a server at `198.51.100.7`, port 443:

1. **Same network?** The laptop compares the server's address with its own subnet. It is outside, so the packet must go to the **default gateway**, the home router at `192.168.1.1`.
2. **ARP.** To put the router's MAC address in the frame, the laptop broadcasts an **ARP** request, "who has 192.168.1.1?", and the router replies with its MAC.
3. **The laptop sends.** Frame: laptop's MAC to router's MAC. IP header: `192.168.1.10` to `198.51.100.7`. The MAC names the **next hop**; the IP names the **final destination**.
4. **The switch** reads only the destination MAC, looks up which port that card is on, and forwards the frame there. It changes nothing.
5. **The router** removes the frame and reads the destination IP. Its **routing table** says: send it to the internet provider. Because it does **NAT** (network address translation), it also rewrites the private source to its public address and a free port, `203.0.113.5:40001`, and records that mapping. Then it wraps the packet in a **new frame**, from its outside MAC to the provider's router.
6. **Across the internet**, every router repeats step 5 without NAT: read the destination IP, choose the next hop, new frame. The IP header stays the same.
7. **The server** sees the packet as coming from `203.0.113.5:40001`. Its reply comes back the same way, and the home router's NAT table maps it back to the laptop.

> MAC addresses get the packet across one link, so every router rewrites the frame. IP addresses name the two ends and stay the same, except that NAT on the home router swaps the private source for its public IP and port. ARP finds the next hop's MAC.
