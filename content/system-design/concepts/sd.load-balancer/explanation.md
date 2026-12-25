Once you run several copies of a web server, something has to decide which copy handles each request. That something is a **load balancer**: a component that receives every request at **one address** and forwards it to **one of several servers**.

```text
               +-> server 1
users -> LB  --+-> server 2
               +-> server 3
```

**What it gives you.**
- **Spread load.** Requests are shared across the servers, so none is overwhelmed. To handle more traffic, add a server.
- **Hide the servers.** Users only know the balancer's address, such as `shop.example`. Servers can be added during a spike, removed at night, or replaced, and users never notice.
- **Route around failures.** The balancer sends each server a small test request every few seconds, called a **health check**. A server that stops answering is taken **out of rotation**: no more requests go to it until it recovers.

**How it chooses a server.** With a simple rule. **Round robin** takes turns: 1, 2, 3, 1, 2, 3. **Least connections** picks the server with the fewest requests in progress. The trade-offs between these rules are their own topic.

**What it needs from the servers.** Any server may receive any request, so the servers should be **stateless**: no user session kept only in one server's memory.

**Isn't the balancer a single point of failure?** Yes, if there is only one: every request passes through it. So it is run as a **pair**: an active balancer and a standby sharing one address. If the active one dies, the standby takes over within seconds. Load balancers rented from cloud providers are already built this way.

**In an interview.** When you draw several servers, draw a load balancer in front of them, say why it is there (spread load, hide servers, health checks), and pre-empt the follow-up by saying it runs as a redundant pair.

> A load balancer receives every request at one address and forwards it to one of several healthy servers. It spreads load, lets servers be added or removed invisibly, and uses health checks to skip dead ones. It runs as a redundant pair so it is not a single point of failure.
