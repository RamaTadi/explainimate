Most network attacks do one of two things: **stop a service from answering** (an attack on availability) or **read or change traffic** that was not meant for the attacker (an attack on confidentiality and integrity).

Why care: "What is a DDoS attack?" and "What is a man-in-the-middle attack?" are common questions, usually followed by "how do you defend against it?"

**Spoofing.** Every packet carries a sender address, and nothing in the basic protocols checks it. **Spoofing** means forging that address so a packet appears to come from somewhere else. It hides the attacker.

**DoS and DDoS.** A **denial of service** (DoS) attack overloads a server so real users cannot get in. A classic one is the **SYN flood**: the attacker sends many TCP SYN messages, each from a spoofed address. For each one, the server replies and keeps a slot in its queue of *half-open* connections, waiting for an ACK that never comes. Once the queue is full, a real user's SYN is dropped. A **distributed** DoS (DDoS) sends the flood from thousands of machines (a *botnet*, a set of hijacked computers), so blocking one address is useless.

Defences: **SYN cookies** (the server keeps no slot until a real ACK arrives), rate limits, and large networks or CDNs (content delivery networks) that filter the flood upstream.

**Man in the middle (MITM).** The attacker sits between two parties, relays everything unnoticed, and can read or change it. Over plain HTTP, a typed password is visible.

**ARP poisoning** is how someone on the same local network gets into the middle. ARP (Address Resolution Protocol) maps an IP address to a device's hardware (MAC) address, and its replies are not verified. The attacker sends a fake reply, "the router's IP is at my MAC", and the victim's laptop starts sending all its traffic to the attacker.

**Why TLS stops MITM.** With HTTPS, the attacker can still relay bytes but cannot read them, and cannot pose as the real site because it has no valid certificate and private key for it. The browser shows a warning instead.

> DDoS floods a server from many machines (for example SYN floods filling the half-open queue); spoofing forges sender addresses; a man in the middle relays and reads traffic, often via ARP poisoning on a LAN. Defend with SYN cookies, rate limits and filtering networks, and use TLS so a middleman cannot read or impersonate.
