In plain HTTP the **client always speaks first**: it sends a request, the server answers, done. But a chat app, a live score or a stock ticker needs the server to say "something new happened" the moment it happens. There are four ways to get there.

Why care: "HTTP vs WebSocket?" and "polling vs long polling?" come up in web and system design interviews, usually as "how would you build live chat?".

**1. Polling (short polling)**

The client asks every few seconds: "anything new?" Most answers are "no". A message that arrives just after a poll waits until the next one. Simple, but wasteful and laggy.

**2. Long polling**

The client asks, and the server **holds the request open** until it has something to send (or a timeout passes). Then it answers, and the client asks again immediately. Delivery is nearly instant and there are few empty replies, but each message still costs a new request.

**3. SSE (server-sent events)**

The client makes one HTTP request, and the server **keeps the response open**, writing each new event into it as it happens. It is plain HTTP and the browser reconnects automatically. But it is **one-way**: server to client only.

**4. WebSocket**

The connection starts as a normal HTTP request with an `Upgrade: websocket` header. The server agrees with `101 Switching Protocols`. From then on, the same TCP connection stays open as a **two-way channel**: either side can send a message at any time, with very little overhead per message.

```python
# Python, with the third-party "websockets" library
async with websockets.connect("wss://chat.example.com") as ws:
    await ws.send("hi")          # client to server, any time
    reply = await ws.recv()      # server to client, any time
```

**Choosing**

| need | pick |
|---|---|
| rare updates, a few seconds late is fine | polling |
| server-to-client feed (scores, notifications) | SSE |
| both sides talk often (chat, games, collaboration) | WebSocket |

The cost of the last two: servers must keep many connections open at once and handle reconnects when they drop.

> Polling asks repeatedly and wastes empty requests; long polling holds each request until there is news; SSE keeps one response open for server-to-client events; a WebSocket upgrades one HTTP connection into a persistent two-way channel, which suits chat.
