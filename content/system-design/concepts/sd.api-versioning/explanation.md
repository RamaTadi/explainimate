Once an API is public, other people's code depends on its exact shape. A phone app installed last year still calls your server today, and you cannot force every user to update it. So changing an API means changing it **without breaking the clients already out there**. That property is called **backward compatibility**.

**Safe changes add; breaking changes take away or alter.** Suppose `GET /v1/users/7` returns:

```json
{"name": "Ana Lee"}
```

- **Additive, safe:** return a new field too, `{"name": "Ana Lee", "email": "a@x.io"}`. An old app reads `name` and simply ignores `email`. New optional fields and new endpoints are safe, as long as clients ignore fields they don't know.
- **Breaking:** rename, remove or change the type of a field, or make a new input required. If you replace `name` with `first_name` and `last_name`, the old app looks for `name`, finds nothing, and shows a blank screen or crashes.

**When you must break, add a version.** Keep the old shape at `/v1` and publish the new one at `/v2`:

```text
old app  ->  GET /v1/users/7  ->  {"name": "Ana Lee"}
new app  ->  GET /v2/users/7  ->  {"first_name": "Ana", "last_name": "Lee"}
```

Both versions usually share the same database and code underneath; `/v1` just translates the answer into the old shape. Putting the version in the URL path is the most visible choice; some APIs put it in a request header instead.

**Retiring the old version.** Announce a **deprecation** date (a warning that `/v1` will stop working), help clients move, and watch how many requests still reach `/v1`. Switch it off only when that traffic is close to zero.

**Rules of thumb.**
- Prefer additive changes; they need no new version.
- Write clients to ignore unknown fields.
- Never change the meaning of an existing field in place.
- Every version you keep is code you must maintain, so don't create versions casually.

> APIs need versions because clients you don't control keep using the old shape. Additive changes such as a new optional field are backward compatible; renaming or removing fields is breaking, so ship it as `/v2` beside `/v1` and retire `/v1` once its traffic is gone.
