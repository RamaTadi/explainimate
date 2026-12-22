**Real-time updates** means the user sees a new message, score or price within moments, without refreshing. The hard part is not one user; it is pushing to millions of them at once.

**Why care:** "polling or WebSockets for a chat app?" and "how do you push updates to millions of users?" are classic interview questions.

**Polling: the client keeps asking.** Every 2 seconds the app asks "anything new?". It is simple, but most answers are "no", and a new message waits until the next ask.

```text
1,000,000 users / 2 seconds = 500,000 requests per second
almost all of them answered: "nothing new"
```

**WebSocket: the server pushes.** A **WebSocket** is one connection that stays open in both directions. The client opens it once. When a message arrives, the server sends it down that connection immediately. No empty requests, no waiting for the next poll.

**The scaling problem.** One server cannot hold millions of open connections. So you run many **connection servers** behind a load balancer, and each user stays connected to one of them. Now Alice is connected to server 1 and Bob to server 3. Alice sends Bob a message. Server 1 receives it, but it does not hold Bob's connection.

**The fix: a pub/sub backbone.** Pub/sub (publish/subscribe) is a messaging system where senders publish to a named **channel** and every subscriber of that channel receives a copy.

```text
server 3 holds Bob     -> subscribes to channel "user:bob"
Alice sends to Bob     -> server 1 publishes to "user:bob"
broker                 -> delivers to server 3
server 3               -> pushes down Bob's open WebSocket
```

Servers do not need to know about each other. For a group chat, each server subscribes to the room's channel when one of its users is in the room, so one publish reaches every member. Messages are also saved to a database, so a user who is offline gets them when they reconnect.

**Trade-offs.** Polling is fine for rare updates, such as checking an order status every minute. WebSockets suit frequent, two-way updates but mean holding many long-lived connections, and reconnecting clients after a server restart.

> Polling wastes requests and adds delay, so I keep a WebSocket open and push. To scale, users spread across many connection servers, and a pub/sub backbone routes each message to the server holding the recipient's connection.
