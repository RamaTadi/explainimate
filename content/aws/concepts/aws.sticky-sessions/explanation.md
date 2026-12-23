**Sticky sessions** make a load balancer send every request from the same user to the **same server**. They exist to rescue apps that keep user data in one server's memory, and they come with two real costs.

**The problem they solve.** A **session** is what a web app remembers about a user between requests: that they are logged in, what is in their cart. Many apps keep it in the memory of the server that handled the first request. With three servers behind a load balancer, the next request may go to a different server, which has never seen this user:

```text
request 1 -> web-A   cart: 2 items (in A's memory)
request 2 -> web-B   cart: empty!
```

**How stickiness works.** On the first response, the load balancer adds a **cookie**, a small piece of text the browser stores and sends back with every request. The cookie names the chosen server. Each later request carries it, and the balancer forwards the request to that server until the cookie expires. You switch this on in the target group's settings.

**Cost 1: the session dies with the server.** If web-A crashes, is replaced, or is removed when traffic drops, every session in its memory is gone. Those users are suddenly logged out or lose their carts.

**Cost 2: uneven load.** Users stay pinned to the servers they started on. When you add a server during a spike, only new users reach it, so the busy servers stay busy.

**The better fix: stateless servers.** Store sessions in a **shared store** that every server can reach, such as ElastiCache (an in-memory cache service) or DynamoDB (a key-value database). Now any server can answer any request, a dead server loses nothing, and the balancer spreads load freely. Stickiness is then not needed.

Stickiness is still acceptable as a stop-gap for a legacy app you cannot change yet.

> Sticky sessions use a cookie to pin each user to one server, so in-memory sessions keep working. But the session is lost if that server dies, and load gets uneven. Prefer stateless servers with sessions in a shared store such as ElastiCache.
