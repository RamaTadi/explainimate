A **firewall** decides which packets may pass. A **VPN** hides and protects your traffic on a network you do not trust. Both sit on the path between you and the internet.

Why care: "What is a firewall?" and "VPN vs proxy?" are common fresher networking questions.

**Firewall: an ordered list of rules.** A firewall sits at the edge of a network, or on one machine, and checks every packet. Each rule names what it matches, such as the protocol, the destination port and the source address, and an action: allow or deny.

```
1  allow  TCP port 443   from anywhere        (the website)
2  allow  TCP port 22    from 198.51.100.0/24 (admin login, office only)
3  deny   everything else
```

Rules are checked **top to bottom, and the first match wins**.

- A packet to port 443 matches rule 1: allowed through to the web server.
- A packet from the internet to port 5432, the database, matches neither allow rule. Rule 3 drops it.

The last rule is the safety net: anything not explicitly allowed is blocked. Most firewalls also remember connections started from inside and let their replies back in.

**VPN: an encrypted tunnel.** A **VPN** (virtual private network) wraps every packet your laptop sends inside an encrypted packet addressed to a **VPN server**. This wrapping is called a **tunnel**.

On café Wi-Fi without a VPN, the café network can see which sites you talk to. With a VPN, it sees only scrambled traffic going to the VPN server. The VPN server unwraps each packet and sends it on, so websites see the VPN server's address. A company VPN uses the same trick to put your laptop logically inside the office network.

**VPN vs proxy.** A **proxy** is a server that forwards requests for one application, such as your browser, and does not by itself encrypt anything. A VPN covers **all** of the device's traffic, at the network level, and encrypts it.

> A firewall filters packets against ordered allow/deny rules on protocol, port and address; first match wins and the rest is denied. A VPN tunnels all device traffic, encrypted, to a VPN server; a proxy only forwards one app's requests.
