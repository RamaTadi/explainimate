An **API key** tells a server *which program* is calling. **Role-based access control** (RBAC) then decides what that program is allowed to do, by checking the caller's **role** on every request.

**Why care:** almost every API you call needs a key, and almost every company system uses roles. Interviews ask "API key vs token?" and "what is RBAC?"

**The API key (authentication).** An API key is a long random secret, such as `sk_live_9f2c…`, issued to a program: a reporting script, a partner's server. The program sends it with every request:

```
GET /orders
X-API-Key: sk_live_9f2c...
```

The server looks the key up and learns the caller: "report-bot, account 17". Treat the key like a password. Keep it out of code and web pages, store only its hash on the server, and rotate it (replace it with a new one) now and then or the moment it leaks.

**Roles (authorization).** Giving each caller its own list of permissions gets messy fast. RBAC adds one layer in between:

```
caller        role      permissions
report-bot -> viewer -> orders:read
partner    -> editor -> orders:read, orders:write
admin-tool -> admin  -> orders:read, orders:write, orders:delete
```

On every request the server asks: which permission does this action need, and does the caller's role include it?

- report-bot sends `GET /orders`: needs `orders:read`; viewer has it, so 200 OK.
- report-bot sends `DELETE /orders/5`: needs `orders:delete`; viewer lacks it, so **403 Forbidden**.

Roles make change cheap. To let every viewer export data, you change one role, not a hundred callers. They also make **least privilege** easy: give each key the smallest role that does its job, so a leaked key can do little damage.

**API key vs login token.** An API key identifies a *program*, lives until someone rotates or deletes it, and suits server-to-server calls. A login token, such as a JWT, is issued to a *person* after they log in, expires within minutes or hours, and represents their session. Both prove who is calling; roles decide what they may do.

> An API key is a long-lived secret that identifies a calling program. RBAC maps callers to roles and roles to permissions, and every request is checked against the caller's role. Give each key the least privilege it needs.
