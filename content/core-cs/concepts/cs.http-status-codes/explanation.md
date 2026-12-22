Every HTTP response starts with a three-digit **status code** that tells the client how the request went. The **first digit** gives the class, so you can read codes you have never seen.

Why care: "what is the difference between 401 and 403?" and "what does 502 mean?" are classic interview questions, and the class tells a client what to do next.

**The four classes you meet every day**

| class | meaning | common codes |
|---|---|---|
| **2xx** | success | `200 OK`, `201 Created`, `204 No Content` |
| **3xx** | go elsewhere | `301 Moved Permanently`, `302 Found`, `304 Not Modified` |
| **4xx** | your request is wrong | `400 Bad Request`, `401`, `403`, `404 Not Found`, `429 Too Many Requests` |
| **5xx** | the server failed | `500 Internal Server Error`, `502 Bad Gateway`, `503 Service Unavailable` |

**The ones interviewers probe**

- `201 Created`: a new resource was made, usually after a POST.
- `301` vs `302`: both send the client to the URL in the `Location` header. 301 means moved for good, 302 means moved for now.
- `304 Not Modified`: "your cached copy is still good", so no body is sent.
- `401 Unauthorized`: the server does not know **who you are**. No login or a bad token. Log in and try again.
- `403 Forbidden`: the server knows who you are, but you are **not allowed**. Logging in again will not help.
- `429 Too Many Requests`: you are sending too fast; slow down.
- `500`: an unhandled bug in the server.
- `502 Bad Gateway`: a **proxy** (a server that forwards requests to another server) got a broken reply from the server behind it.
- `503 Service Unavailable`: the server is overloaded or down for maintenance, usually for a while.

**What to do next**

A 4xx means the client must change something. Sending the same request again will fail again, except 429, where waiting helps. A 5xx means the server had a problem; trying again later, with growing pauses between tries, may succeed. Only retry automatically when the request is safe to repeat.

> The first digit gives the class: 2xx success, 3xx redirect or use cache, 4xx client error, 5xx server error. 401 means not authenticated, 403 means authenticated but not allowed. Fix the request on a 4xx; a 5xx may be worth retrying later.
