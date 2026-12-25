A **proxy** is a server in the middle that receives requests and passes them on for someone else. A **forward proxy** works for the clients; a **reverse proxy** works for the servers.

Why care: almost every production website sits behind a reverse proxy, and "forward vs reverse proxy" is a classic fresher question.

**Forward proxy: in front of the clients.** Picture an office. Every browser in the office is set to send its requests to the company proxy, and the proxy fetches the pages from the internet.

```text
office laptop -> forward proxy -> internet -> any website
```

The website sees the proxy's address, not the laptop's. Because all traffic passes through it, the proxy can block sites by policy, hide who the clients are, and cache popular pages for everyone in the office.

**Reverse proxy: in front of the servers.** Now picture a shop's website. Users type `shop.example.com`, and that name points at the reverse proxy. It passes each request to one of the app servers behind it, inside the company network.

```text
user -> internet -> reverse proxy -> app server 1, 2 or 3
```

The user sees only the proxy. They never learn how many servers there are or where they live.

The two are mirror images: a forward proxy hides the clients from the servers; a reverse proxy hides the servers from the clients.

Because every request passes through a reverse proxy, it is the natural place for shared jobs:

- **HTTPS termination**: decrypting HTTPS once, so the app servers don't have to.
- **Caching and compression** of responses.
- **Rate limiting**: refusing clients that send too many requests.
- **Load balancing**: spreading requests over several servers.

So a **load balancer** is a kind of reverse proxy whose main job is spreading load. A reverse proxy with a single server behind it is still useful for the other jobs.

> A forward proxy sits in front of clients and acts for them, to filter, cache or hide them. A reverse proxy sits in front of servers and acts for them: it hides them and handles HTTPS, caching, rate limits and load balancing. A load balancer is a reverse proxy focused on spreading load.
