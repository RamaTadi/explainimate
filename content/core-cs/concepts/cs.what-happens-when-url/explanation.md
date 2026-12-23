Loading a page is a chain of small conversations, each needing the one before: find the server's address, connect, secure the connection, ask for the page, then draw it.

Why care: "what happens when you type google.com and press Enter?" is perhaps the most famous interview question, because it joins DNS, TCP, TLS, HTTP and the browser into one story.

Take `https://example.com/news`:

1. **Parse and check the cache.** The browser splits the URL into the **scheme** `https` (encrypted, port 443 by default), the **host** `example.com` and the **path** `/news`. If it already holds a fresh copy of the page, it can show it and stop.
2. **DNS.** Computers connect to IP addresses, not names. The browser checks its own cache and the operating system's. If both miss, a **DNS resolver** looks the name up, asking the root, `.com` and example.com's own name servers, and returns an IP address such as `203.0.113.7`.
3. **TCP.** The browser opens a **TCP** connection to that address on port 443 with the three-way handshake: SYN, SYN-ACK, ACK. TCP gives a reliable, ordered stream of bytes.
4. **TLS.** Inside that connection, a **TLS** handshake runs. The server sends its **certificate**; the browser checks it is signed by a trusted authority and names example.com. Both sides agree on secret keys, and everything after this is encrypted.
5. **HTTP.** The browser sends `GET /news` with headers such as `Host` and its cookies. The request may pass a load balancer or proxy before reaching the application server. The response returns a status such as `200 OK`, headers such as `Cache-Control`, and the HTML.
6. **Render.** The browser parses the HTML into the **DOM**, a tree of the page's elements. It finds the CSS, scripts and images the page needs and fetches them too, often over the same connection. Then it works out the layout and paints pixels.

Each network step costs at least one **round trip**, a message there and back. That is why caching, reusing connections and servers placed close to users make pages faster.

> The browser parses the URL and checks its cache; DNS turns the name into an IP; TCP connects; TLS verifies the certificate and sets up encryption; HTTP fetches the HTML; the browser fetches the page's resources, then lays out and paints.
