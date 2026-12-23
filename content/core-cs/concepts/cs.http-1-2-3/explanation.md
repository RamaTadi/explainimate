HTTP/1.1, HTTP/2 and HTTP/3 speak the same language (methods, headers, status codes). What changed is **how many requests can share one connection at once**, and what that connection runs on.

Why care: "what does HTTP/2 improve?" and "why does HTTP/3 use QUIC?" are common web and performance questions.

**The test: one page, three files**

The browser needs `style.css`, `app.js` and `logo.png` from the same server. Say `style.css` is slow to generate.

**HTTP/1.1: reuse, but one at a time**

- **Keep-alive**: the TCP connection stays open after a response, so the next request skips setting up a new connection.
- But on that connection, requests go **one at a time**: send, wait for the full response, then send the next.
- So `app.js` and `logo.png` wait behind the slow `style.css`. Browsers work around it by opening several connections in parallel, which costs extra setup.

**HTTP/2: many streams on one connection**

- Each message is cut into small **frames**, each tagged with a **stream** number.
- Frames from many streams are interleaved on **one TCP connection**. This is called **multiplexing**.
- All three files download at the same time. The slow CSS no longer holds up the others. Headers are also compressed.

The catch: TCP delivers bytes strictly in order. If one packet is lost, TCP holds back everything after it until the resend arrives, so *every* stream pauses, even ones whose data arrived fine.

**HTTP/3: the same streams on QUIC**

- HTTP/3 runs on **QUIC**, a transport built on UDP that does its own reliability, **per stream**.
- A lost packet now delays only the stream it belonged to; the others carry on.
- QUIC also sets up the connection and the encryption together, so the first request leaves after fewer round trips.

| | HTTP/1.1 | HTTP/2 | HTTP/3 |
|---|---|---|---|
| runs on | TCP | TCP | QUIC over UDP |
| requests per connection at once | 1 | many | many |
| one lost packet blocks | that connection | all streams | only its stream |

> HTTP/1.1 reuses connections with keep-alive but handles one request at a time per connection. HTTP/2 multiplexes many streams over one TCP connection. HTTP/3 runs those streams on QUIC over UDP, so a lost packet stalls only its own stream.
