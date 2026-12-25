**ARP** (Address Resolution Protocol) answers one question on a local network: "which **MAC address** belongs to this **IP address**?"

Why care: "What is ARP?" is a common fresher question, and it is the missing step in every "trace a packet" answer.

**The gap ARP fills.** Your laptop knows the printer's IP, `192.168.1.30`. But to cross the local network, the packet must go inside a **frame**, and a frame is addressed to a MAC, the hardware address of a network card. So the laptop must find the printer's MAC.

**How it works.**

1. **Check the cache.** The laptop keeps an **ARP cache**: recently learned IP-to-MAC pairs. If the pair is there, done.
2. **Ask everyone.** If not, it sends an **ARP request** as a **broadcast**, a frame addressed to every device on the local network (MAC `ff:ff:ff:ff:ff:ff`): "Who has 192.168.1.30? Tell 192.168.1.20."
3. **Only the owner answers.** Every device receives the request; the others ignore it. The printer sends an **ARP reply** straight back: "192.168.1.30 is at `b8:27:eb:4c:01:30`."
4. **Remember it.** The laptop stores the pair in its cache and sends the real frame. Entries expire after a while, so changes are noticed.

You can see your own cache with `arp -a`.

**Outside your network.** Broadcasts do not cross routers. To reach a web server at `203.0.113.50`, outside its subnet, the laptop does **not** ARP for the server. It ARPs for its **default gateway**, the router at `192.168.1.1`, and sends the frame to the router's MAC, with the server's IP inside the packet.

**The weakness.** ARP trusts every reply; nothing proves who sent it. An attacker on the same network can reply "192.168.1.1 is at *my* MAC" and receive traffic meant for the router. This is **ARP spoofing** (or poisoning), a classic local attack.

> ARP maps an IP address to a MAC address on the local network. The sender checks its cache; if missing, it broadcasts "who has this IP?", the owner replies with its MAC, and the answer is cached. For remote addresses it ARPs for the default gateway. Replies are unauthenticated, enabling spoofing.
