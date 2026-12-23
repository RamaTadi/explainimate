A **URL** (uniform resource locator) is a web address, and it is not one blob of text: it is a few pieces glued together, and each piece has one job.

Why care: "what are the parts of a URL?" opens many web interviews, and knowing the pieces explains DNS, ports and query parameters at once.

**One URL, taken apart**

```
https://shop.example.com:8080/books?q=python#reviews
```

| piece | here | job |
|---|---|---|
| scheme | `https` | which protocol to speak: HTTP over an encrypted connection |
| host | `shop.example.com` | which machine; DNS turns the name into an IP address |
| port | `8080` | which program on that machine |
| path | `/books` | which resource on the server |
| query | `q=python` | extra `key=value` options, joined with `&` |
| fragment | `reviews` | a spot inside the page |

The port is usually left out. Then the scheme's default is used: **443 for https, 80 for http**.

**What actually reaches the server**

The browser uses the host and port to open a connection. Then it sends only this:

```
GET /books?q=python HTTP/1.1
Host: shop.example.com
```

The path and query travel in the request line. The host travels in the `Host` header, because one server may host many sites. The **fragment never leaves the browser**: it is kept locally and used to scroll to the element named `reviews`.

**Special characters**

Spaces and symbols such as `&` would break the pieces apart, so they are written as `%` plus a code: a space becomes `%20`. This is called percent-encoding.

**URI vs URL**

A **URI** (uniform resource identifier) is any string that identifies something. A URL is a URI that also says *where* the thing is and *how* to fetch it. So every URL is a URI, but not the other way round: `urn:isbn:9780134685991` names a book without saying where to get it. In everyday web talk the two words are used almost interchangeably.

> A URL is scheme://host:port/path?query#fragment. The scheme picks the protocol, host and port pick the machine and program, path and query pick the resource. The fragment stays in the browser. A URI identifies; a URL also locates.
