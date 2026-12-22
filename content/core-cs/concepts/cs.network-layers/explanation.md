Sending a message across the internet is split into **layers**. Each layer does one job and relies on the layer below it.

Why care: "Explain the OSI layers" and "Which layer is TCP?" are standard fresher questions, and later topics (load balancers, TLS) are described by layer.

Your laptop asks a server for a web page. Four jobs must happen:

| layer (TCP/IP model) | its job | examples |
|---|---|---|
| application | what the programs say | HTTP, DNS |
| transport | get data to the right program, reliably if needed | TCP, UDP |
| internet | find a route across networks to the right machine | IP |
| link | move bits over one hop: one cable or radio link | Ethernet, Wi-Fi |

**Down, across, up.** The browser writes `GET /` (an HTTP request). Going **down**, each layer wraps it with a small note of its own, called a header: TCP's, then IP's, then Wi-Fi's. The bits cross the network. A **router**, a box that forwards packets between networks, unwraps only up to the internet layer: it reads the destination IP address and passes the packet on. On the server the message goes **up**, each layer removing its own header, until the web server reads `GET /`. Each layer only "talks" to the same layer on the other side.

Why layers? Each can change on its own. Wi-Fi can replace a cable without touching HTTP.

**OSI vs TCP/IP.** OSI (Open Systems Interconnection) is a textbook model with seven layers. TCP/IP is the four-layer model the internet actually uses. They line up like this:

- OSI 7 application, 6 presentation, 5 session → TCP/IP application
- OSI 4 transport → transport
- OSI 3 network → internet (IP, routers)
- OSI 2 data link, 1 physical → link (switches, cables, radio)

So HTTP is layer 7, TCP and UDP are layer 4, IP and routers are layer 3, and switches are layer 2.

**LAN vs WAN.** A LAN (local area network) links devices in one home or office, through Wi-Fi or a switch. A WAN (wide area network) links LANs across cities and countries. The internet is the biggest WAN.

> Networking is layered: application (HTTP), transport (TCP/UDP), internet (IP), link (Ethernet/Wi-Fi). Data goes down the sender's stack, each layer adding a header, and up the receiver's. OSI's seven layers map onto these four.
