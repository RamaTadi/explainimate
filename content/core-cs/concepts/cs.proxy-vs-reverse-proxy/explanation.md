A **proxy** is a server in the middle: it receives a request and sends it on for someone else. The question is *who it works for*. A **forward proxy** works for the clients; a **reverse proxy** works for the servers.

Why care: "forward vs reverse proxy?" and "proxy vs VPN?" are classic networking questions, and you meet both every day at work.

**Forward proxy: the client knows, the website doesn't**

An office sets every laptop to use the company proxy. The browser sends each request to the proxy instead of the website.

```
laptop -> proxy:   GET http://news.example/ HTTP/1.1      (full URL)
laptop -> proxy:   CONNECT news.example:443 HTTP/1.1      (HTTPS)
```

For plain HTTP the laptop gives the proxy the full URL, and the proxy fetches it. For HTTPS it asks the proxy to `CONNECT`: open a tunnel and pass encrypted bytes both ways. Then the proxy sees only the host name, not the pages. Either way, the website sees the proxy's address, not the laptop's. Uses: blocking sites, hiding who the clients are, sharing a cache.

**Reverse proxy: the server side knows, the client doesn't**

A shop's DNS points `shop.example.com` at its reverse proxy. Your browser thinks the proxy *is* the shop and sends a normal request:

```
GET /cart HTTP/1.1
Host: shop.example.com
```

The proxy picks one of the app servers hidden behind it and forwards the request. Since the app server now only sees the proxy's address, the proxy adds a header with the real one: `X-Forwarded-For: 198.51.100.7`. Uses: hiding and protecting the servers, handling HTTPS, caching, spreading load.

**Mirror images**

| | forward proxy | reverse proxy |
|---|---|---|
| works for | the clients | the servers |
| who set it up | clients are configured to use it | the site, via DNS |
| who is hidden | the clients | the servers |

**Proxy vs VPN**

A **VPN** (virtual private network) carries *all* of a device's traffic, from every app, through an encrypted tunnel to the VPN server. A forward proxy usually handles only the apps set to use it, often just the browser's web requests.

> A forward proxy acts for clients: they are configured to use it and websites see the proxy. A reverse proxy acts for servers: DNS points at it, clients think it is the site, and it forwards to hidden servers.
