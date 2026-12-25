**Encapsulation** is how data is packaged for the network: on the way down the sender's layers, each layer wraps what it was given in its own **header**, a small block of control information. On arrival, each layer removes its own header again.

Why care: "What is encapsulation? Segment vs packet vs frame?" is a standard fresher question, and it explains what routers and switches actually read.

Your browser sends `GET /index.html`. Going **down** the sender's stack:

1. **Application**: the HTTP request is the **data**.
2. **Transport**: TCP adds a header with the **ports** (which program on each machine) and sequence numbers. The result is a **segment**.
3. **Internet**: IP adds a header with the source and destination **IP addresses** (which machine, end to end). The result is a **packet**.
4. **Link**: Ethernet or Wi-Fi adds a header with **MAC addresses** (the hardware address of the next device on this local network) and a **trailer**, a check value at the end that detects damage. The result is a **frame**, sent as **bits**.

Each layer treats everything it receives as an unopened parcel, its **payload**. IP never reads the TCP header; TCP never reads the HTTP request.

On the receiver it runs **up** in reverse, called **decapsulation**: the link layer checks and strips the frame header and trailer, IP removes its header, TCP removes its header, and the web server gets exactly `GET /index.html`.

| layer | unit | its header names |
|---|---|---|
| application | data (message) | (the request itself) |
| transport | segment | ports |
| internet | packet | IP addresses |
| link | frame | MAC addresses |
| physical | bits | none |

Why wrap in layers? Each layer can change without touching the others. Switching from cable to Wi-Fi changes only the frame; the packet inside is the same.

A router in the middle unwraps only as far as the IP header, picks the next hop, and wraps the packet in a fresh frame for that hop.

> Encapsulation: each layer wraps the unit from above with its own header. Data becomes a segment (ports), a packet (IP addresses), then a frame (MAC addresses plus a check trailer), sent as bits. The receiver strips the headers in reverse order.
