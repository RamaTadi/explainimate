**Headers** are the `Name: value` lines at the top of every HTTP request and response. They are not the data itself; they are instructions about the data: which site, who is asking, what format.

Why care: most "it works in the browser but my API call fails" bugs are a missing or wrong header, and interviews ask what `Host`, `Content-Type` and `Authorization` do.

**One request, read line by line**

```
POST /api/orders HTTP/1.1
Host: shop.example.com
Authorization: Bearer abc123
Content-Type: application/json
Accept: application/json
Content-Length: 12

{"book": 42}
```

- `Host`: **which site**. One server, at one IP address, often runs many sites. This header picks `shop.example.com` instead of `blog.example.com`.
- `Authorization`: **who is calling**. It carries credentials, here a token (a random string the server issued at login). Missing it? The server answers `401 Unauthorized`.
- `Content-Type`: **how to read the body**. The body is just bytes; `application/json` says "parse these as JSON". Wrong or missing, and the server answers `415 Unsupported Media Type` or `400 Bad Request`.
- `Accept`: **what the client wants back**. The server can choose JSON instead of an HTML page.
- `Content-Length`: **where the body ends**, in bytes. The connection may carry the next message straight after, so the receiver must know where to stop.

**The response has headers too**

```
HTTP/1.1 201 Created
Content-Type: application/json
Content-Length: 9

{"id": 7}
```

Here `Content-Type` tells the client to parse the reply as JSON. The same header with `text/html` would make a browser draw it as a web page.

**Rules of thumb**

- Header names ignore upper and lower case: `content-type` and `Content-Type` are the same header.
- Apps may add their own, such as `X-Request-Id`, to trace a request through many servers.
- Other headers carry other features: `Cookie` and `Set-Cookie` for sessions, `Cache-Control` for caching.

> Headers are metadata about an HTTP message. Host picks the site, Authorization says who is calling, Content-Type says how to read the body, Accept says what format to return, Content-Length says where the body ends.
