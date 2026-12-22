HTTP is **stateless**: each request is read on its own, and the server keeps no memory of the last one. Yet a shop knows you are logged in on every page. The trick is a **cookie** that carries a **session id**.

Why care: "how does a site remember you if HTTP is stateless?" and "cookie vs session?" are standard web interview questions.

**The flow**

1. You log in with `POST /login`. The server checks your password.
2. The server creates a **session**: a small record it keeps on its side, such as `a7f3… → user ada`, filed under a long random **session id**.
3. The response includes a header: `Set-Cookie: sid=a7f3…; HttpOnly; Secure`.
4. The browser stores that **cookie**, a small named piece of text tied to this site.
5. On every later request to the site, the browser adds it automatically: `Cookie: sid=a7f3…`.
6. The server looks up the id, finds the session and knows it is Ada.

**Cookie vs session**

| | cookie | session |
|---|---|---|
| lives in | the browser | the server (memory, database or cache) |
| holds | a small value, here just the id | the user's data: who, cart, expiry |
| sent | automatically with every request to that site | never sent; looked up by id |

The cookie is the **key**; the session is the **locker**. Logging out deletes the locker, so the key opens nothing.

**Keeping it safe**

Whoever holds the cookie is treated as you, so it must not leak.

- `HttpOnly`: page scripts cannot read the cookie, so injected code cannot steal it.
- `Secure`: the browser only sends it over HTTPS (encrypted connections).
- The id is long and random, so nobody can guess one, and the session expires after a while.

A cookie does not have to hold a session id. Sites also use cookies for preferences, such as a language choice. But "remember who is logged in" is their classic job.

> HTTP is stateless, so after login the server stores a session under a random id and sends the id in a Set-Cookie header. The browser returns it in a Cookie header on every request, and the server looks the session up. The cookie is the key; the session is the data.
