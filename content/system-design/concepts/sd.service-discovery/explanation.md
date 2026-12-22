In a microservices system, the orders service needs to call the payments service. But where *is* payments? It runs as several copies, called **instances**, and their network addresses (an IP address plus a port, like `10.0.0.7:8080`) keep changing: instances crash, get replaced, and are added or removed as traffic rises and falls.

**Hard-coding an address breaks.** If orders has `PAYMENTS = "10.0.0.5:8080"` in its config and that instance is replaced, every call fails, even though healthy payments instances are running elsewhere.

**Service discovery** solves this: services find each other **by name** at run time. The heart of it is a **service registry**, a small, highly available service that keeps a live list of every service name and the addresses of its instances.

```text
registry
payments -> 10.0.0.7:8080, 10.0.0.9:8080
users    -> 10.0.1.3:8080
```

**How the list stays correct.**
1. **Register.** When an instance starts, it adds its address to the registry under its service name.
2. **Heartbeat.** It then sends a short "I'm alive" message every few seconds.
3. **Expire.** If heartbeats stop (the instance crashed or the network to it broke), the registry removes it after a short timeout. Instances shutting down cleanly also deregister themselves.

**How a caller uses it.** Orders asks the registry "where is payments?", gets the current list, picks one address and calls it. Callers usually keep the list in a short-lived local cache so they don't ask on every request.

There are two common shapes:
- **Client-side discovery**: the caller queries the registry and chooses an instance itself, spreading load across the list.
- **Server-side discovery**: the caller sends the request to a load balancer or router at a fixed name; that component looks up the registry and forwards the request. Callers stay simple.

DNS, the internet's name-to-address system, is often used as a simple form of discovery: the name `payments.internal` resolves to the current instance addresses.

**The trade-offs.** The registry is critical: if it is down, new lookups fail, so it runs as several copies and callers keep their last known list. And a list is never perfectly fresh, an instance can die between a lookup and the call, so callers still need timeouts and retries.

> Service discovery lets services find each other by name instead of hard-coded addresses. Instances register with a service registry and send heartbeats; silent instances are removed, so lookups return live addresses. Callers either pick an instance themselves or go through a load balancer.
