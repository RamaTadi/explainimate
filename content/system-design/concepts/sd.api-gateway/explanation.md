With microservices, one app might have a users service, an orders service and a catalog service, each at its own address. Without help, every mobile app and web page would need to know all those addresses, and every service would have to check logins and limits itself.

An **API gateway** fixes this. It is a single entry point, a **reverse proxy** (a server that receives requests on behalf of other servers) placed in front of all the services. Clients talk only to the gateway.

**What a gateway does for each request:**
1. **Authenticates**: checks the caller's token (a signed proof of who they are). No valid token, and the gateway answers `401 Unauthorized` itself; the services never see the request.
2. **Rate-limits**: counts how many requests this caller has made recently. Over the limit, it answers `429 Too Many Requests`.
3. **Routes**: looks at the path and forwards the request to the right service.

```text
GET /users/7      -> users service
GET /orders/42    -> orders service
GET /products?q=… -> catalog service
```

It often also handles **TLS termination** (decrypting HTTPS once at the edge), request logging, and combining several service calls into one response for a mobile screen.

**Why it helps.**
- Clients know **one address**. Services can be split, moved or renamed behind it.
- **Cross-cutting checks are done once**, the same way for every service, instead of being copied into each one.
- Internal services can stay on a private network.

**API gateway vs load balancer**, a common interview question. A **load balancer** spreads requests across identical copies of *one* service. A gateway decides *which* service a request is for and applies API rules such as authentication and limits. They are often used together: clients reach a load balancer in front of several gateway copies, and the gateway forwards to each service, which may have its own load balancer.

**The costs.**
- **An extra hop** on every request, adding a little delay.
- **A single point of failure** if you run only one: run several copies behind a load balancer.
- **A bottleneck for change** if business logic creeps in. Keep it thin: checks and routing only; rules about orders belong in the orders service.

> An API gateway is the single entry point to a set of services: it authenticates callers, applies rate limits and routes each request by path. A load balancer spreads load over copies of one service; a gateway chooses the service. Run several copies and keep business logic out.
