A **sticky session** means the load balancer sends every request from one user to the same server. It is also called **session affinity**.

Why care: it is a common way to make a server that remembers users work behind a load balancer, and interviewers ask why it is usually a bad idea.

Here is the setup. Alice logs in and lands on server 2. Server 2 keeps her **session**, the data about her visit (who she is, her cart), in its own memory. Server 1 and server 3 know nothing about her. So the load balancer must send her back to server 2 every time.

It usually does that with a **cookie**, a small value the browser stores and sends back with every request:

```http
HTTP/1.1 200 OK
Set-Cookie: lb=s2            <- set on the first response

GET /cart HTTP/1.1
Cookie: lb=s2                <- the load balancer reads this, picks server 2
```

Some load balancers hash the client's IP address instead; the effect is the same.

Two things go wrong.

1. **Uneven load.** Users stay where they first landed. One server can collect many long, busy sessions while another sits idle. A newly added server gets none of the existing users, so adding capacity helps slowly.
2. **Lost sessions.** If server 2 crashes, the load balancer has to send Alice somewhere else. Her session existed only on server 2, so she is logged out and her cart is empty.

The fix is to make servers **stateless**: they keep nothing about a user between requests. Session data goes to a shared **session store**, a database or cache every server can reach. The cookie carries only a session id. Any server can look the session up, so the load balancer is free to send each request anywhere, and a crash loses nothing.

Stickiness is fine as a speed-up, for example to reuse data a server already loaded, as long as the server never holds the only copy.

> Sticky sessions pin a user to one server, usually with a cookie, because that server holds their session in memory. It makes load uneven and a crash loses sessions, so keep servers stateless and put sessions in a shared store.
