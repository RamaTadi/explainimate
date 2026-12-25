**HTTP** (HyperText Transfer Protocol) is the language browsers, apps and servers use to talk on the web. The client sends a **request**; the server sends back a **response**. Both are plain, structured text sent over a TCP connection, which delivers the bytes reliably and in order.

Why care: every API call, page load and "what happens when you type a URL" answer is built on this one exchange.

**A request**

```text
GET /users/42 HTTP/1.1
Host: api.example.com
Accept: application/json
Authorization: Bearer abc123
```

- The **request line**: the method (`GET`, what to do), the path (`/users/42`, which thing) and the protocol version.
- **Headers**: `Name: value` lines of extra information about the request.
- A blank line ends the headers. A body may follow; `GET` usually has none, while `POST` carries the data being sent.

**A response**

```text
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 25

{"id": 42, "name": "Ada"}
```

- The **status line**: version, a three-digit status code (`200`) and a short reason (`OK`).
- Headers, a blank line, then the **body**: the actual content.

**Three headers you will be asked about**

- `Host`: which website the request is for. One server often hosts many sites, so it needs to know.
- `Content-Type`: how to read the body, such as `application/json` or `text/html`.
- `Authorization`: who is calling, for example a token proving you are logged in.

**HTTP is stateless**

The server keeps no memory of earlier requests as part of the protocol. Each request is read on its own. So a client must send its identity with **every** request, in an `Authorization` header or a cookie. If it leaves that out, the server treats it as a stranger, even one second after the last request.

Statelessness sounds like a limitation, but it is a strength: any server in a group can answer any request, which makes scaling out simple.

> HTTP is a stateless request-response protocol over TCP. A request has a method, path, headers and optional body; a response has a status code, headers and optional body. Because the server remembers nothing between requests, each request carries its own credentials.
