**Authentication** proves *who* is making a request. **Authorization** decides *what* that person is allowed to do. They are two separate checks, and authentication always comes first.

**Why care:** most security bugs in web apps are not broken logins. They are missing permission checks, where a logged-in user can read or change data that belongs to someone else.

**A small example.** Alice uses a blog app.

```
1. Alice logs in with her username and password
   -> authentication: the server now knows "this is alice"
2. Alice sends: DELETE /posts/7     (her own post)
   -> authorization: alice owns post 7 -> allowed (200 OK)
3. Alice sends: DELETE /posts/9     (Bob's post)
   -> authorization: alice does not own post 9 -> 403 Forbidden
```

In step 3 Alice is fully logged in. The login check passes; the permission check fails.

**How it works.** A server (the program that answers requests) runs two gates in order:

- **Gate 1, authentication ("who are you?").** The caller shows proof: a password at login, then a token or session cookie (a small ticket the browser sends with every request) on later requests. The result is an identity, such as `user = alice`.
- **Gate 2, authorization ("may you do this?").** The server looks up the rules for that identity: who owns the post, which role the user has. The result is allow or deny, for *this* action on *this* item.

The two failures have different HTTP status codes (the number a server returns to say how a request went):

- **401 Unauthorized** means gate 1 failed: "I don't know who you are; log in." The name is misleading; it is really about authentication.
- **403 Forbidden** means gate 2 failed: "I know who you are, and the answer is no."

An analogy: at a hotel, the front desk checks your ID (authentication). Your key card then opens only your own room (authorization).

**Rule of thumb:** check authorization on the server, on every request, for every item. Hiding a "delete" button in the page is not a check, because anyone can send the request directly.

> Authentication proves who you are; authorization decides what you may do. Authentication comes first and failing it is a 401; a known user who lacks permission gets a 403. Authorization is checked on the server for every request.
