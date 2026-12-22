**REST** (Representational State Transfer) is a style for designing web APIs that uses HTTP the way it was meant to be used. It is not a library or a protocol; it is a set of rules of thumb.

Why care: "what makes an API RESTful?" is asked in almost every backend interview, and the answer is short once you see the pieces.

**Without REST**, every action gets its own URL:

```text
POST /getUser       {"id": 42}
POST /createUser    {"name": "Ada"}
POST /deleteUser    {"id": 42}
```

Every new action is a new URL to learn, and nothing tells a cache or a tool what is safe to repeat.

**With REST**, three ideas carry the design.

**1. Resources are nouns, named by URLs.** A **resource** is any thing the API exposes.

- `/users`: the collection of users
- `/users/42`: one user
- `/users/42/orders`: that user's orders

**2. Verbs come from HTTP.** The same few methods work on every resource:

```text
GET    /users/42    read user 42
POST   /users       create a user
PUT    /users/42    replace user 42
DELETE /users/42    remove user 42
```

The server answers with a **representation** of the resource, usually JSON, plus a status code that says how it went: `200`, `201 Created`, `404`.

**3. Every request is stateless.** Each request carries everything the server needs: the URL, the body and the credentials, such as a token in the `Authorization` header. The server keeps no memory of "where this client was" between requests.

That third rule is what makes REST scale. A **load balancer** (a component that spreads requests across several servers) can send request 1 to server A and request 2 to server B. B never saw request 1, and does not need to. If A crashes, nothing is lost.

**REST vs SOAP**

SOAP is an older, stricter **protocol**: every call is an XML envelope, usually sent with POST to one URL, with the operation named inside the message. REST is a lighter **style** that uses URLs, methods and status codes directly.

> REST models an API as resources named by URLs, acted on with the standard HTTP methods, returning representations such as JSON with meaningful status codes. Each request is stateless, so any server can handle it, which makes scaling and caching simple.
