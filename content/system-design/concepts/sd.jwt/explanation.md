A **JWT** (JSON Web Token, said "jot") is a small signed ticket that a server gives you after login. You send it with each request, and any server can check it without looking anything up.

**Why care:** "sessions or tokens?" and "how do you log out a JWT?" are common interview questions. The answer hinges on one trade-off: no lookup, but no easy revocation.

**What is inside.** A JWT is three parts joined by dots:

```
eyJhbGciOiJIUzI1NiIs... . eyJzdWIiOiI0MiIs... . aIB8NlpxxhDX...
      header                   payload               signature
{"alg": "HS256"}    {"sub": "42", "role": "user",    HMAC(secret key,
                     "exp": 1767225600}               header.payload)
```

- The **header** names the signing method.
- The **payload** holds *claims*: facts such as the user id (`sub`), a role and an expiry time (`exp`).
- The **signature** is a value computed from the header, the payload and a secret key that only the servers know.

The first two parts are only *encoded* (written in a text-safe alphabet), not encrypted. Anyone can read them, so never put secrets in a payload.

**How verification works.** The client sends the token in a header: `Authorization: Bearer <token>`. The server recomputes the signature from the header, the payload and its key. If it matches and `exp` is in the future, the claims are trusted. If someone edits the payload, say `"role": "admin"`, the signatures no longer match and the request is rejected.

Compare a **server-side session**: the server stores `session id -> user` and must look that up on every request. A JWT carries the facts itself, so many servers can verify it without sharing a session store.

**The drawback: revocation.** To log someone out of a session, you delete its record and it stops working at once. A JWT is checked by its signature alone, so a stolen or logged-out token stays valid **until it expires**.

**The usual fix:**

- Keep access tokens **short-lived** (minutes).
- Pair them with a longer-lived **refresh token** that is checked in the database before a new access token is issued, and can be revoked there.
- If you need instant revocation, keep a deny-list of revoked token ids, which brings back a lookup.

> A JWT is a signed header.payload.signature token: servers verify it with a key, no lookup, but the payload is readable and the token stays valid until it expires. Use short-lived access tokens plus revocable refresh tokens.
