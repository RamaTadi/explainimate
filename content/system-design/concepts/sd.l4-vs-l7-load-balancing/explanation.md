A **layer 4** load balancer chooses a server using only network addresses and ports. A **layer 7** load balancer reads the actual HTTP request, such as its URL, and chooses based on that.

Why care: it decides what routing you can do. "Send `/api` to one group of servers and `/images` to another" is only possible at layer 7.

The numbers come from how networking is described in **layers**. Two of them matter here:

- **Layer 4, the transport layer**: the TCP connection. It carries a source and destination IP address and a **port**, a number that says which program on the machine gets the data (443 for HTTPS).
- **Layer 7, the application layer**: the message inside, here an HTTP request.

One request seen at each layer:

```text
layer 4:  198.51.100.7:51000 -> 203.0.113.10:443   (TCP)
layer 7:  GET /images/cat.png
          Host: shop.example.com
          Cookie: session=abc
```

A **layer 4 balancer** sees only the first line. Every request to port 443 looks the same, so it picks a server per connection and then just forwards the bytes in both directions. It does little work, so it is very fast, and it works for any TCP traffic, such as a database or game protocol. But every server behind it must be able to answer any request.

A **layer 7 balancer** reads the whole request. It can route by path (`/api/*` to API servers, `/images/*` to image servers), by host name, by header or by cookie. That lets you scale each group of servers separately. It can also retry failed requests and add headers.

The price: to read the request, it must end the client's TCP connection, **decrypt** HTTPS (so it holds the site's certificate), parse the HTTP, then open its own connection to the chosen server. That is more work per request than forwarding bytes.

Rule of thumb: most web applications use a layer 7 balancer. Pick layer 4 when you need raw speed, very many connections, or non-HTTP traffic.

> A layer 4 load balancer routes by IP and port without reading the request, so it is fast and protocol-agnostic. A layer 7 load balancer reads the HTTP request and can route by URL, header or cookie, at the cost of decrypting and parsing each one.
