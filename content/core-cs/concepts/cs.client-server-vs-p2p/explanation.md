There are two basic ways to arrange the machines in a networked system. In **client-server**, one central machine serves everyone. In **peer-to-peer (P2P)**, every machine serves every other.

Why care: "client-server vs peer-to-peer?" is a common fresher question, and the trade-off (control vs scale) comes back in every system design.

**Client-server.** The roles are fixed. A **client** (your browser, a phone app) sends a request; a **server**, which owns the data, does the work and replies. The web, email and online banking work this way.

- Good: one place to control, secure, back up and update.
- Bad: every client shares the same server. As users grow, each gets a smaller slice, so the server must be scaled up. And if it goes down, nobody is served: a **single point of failure**.

**Peer-to-peer.** Every machine, called a **peer**, is both client and server. Peers send data straight to each other.

File sharing with BitTorrent shows it best. A big file is split into pieces. Each peer downloads pieces from several other peers at once and **uploads the pieces it already has** to others.

- Good: a new peer adds demand but also adds upload capacity, so the system **gets stronger as it grows**. No single machine's failure stops it.
- Bad: no central control. It is harder to secure, to trust what peers send, and to keep data consistent. Peers come and go at any moment.

| | client-server | peer-to-peer |
|---|---|---|
| who serves | one central server | every peer |
| more users | server gets busier | more capacity too |
| failure | server down = all down | peers drop, rest go on |
| control, security | easy | hard |

**In practice** many systems mix the two. A video call app uses a server to help two people find each other, then often sends the audio and video directly between them.

> In client-server, clients request and a central server owns the data and replies: easy to control and secure, but it is a bottleneck and single point of failure. In peer-to-peer, each machine is both client and server and shares directly, so capacity grows with users, at the cost of control.
