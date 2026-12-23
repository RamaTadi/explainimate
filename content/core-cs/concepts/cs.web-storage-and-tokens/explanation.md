A browser can keep small pieces of data for a site in three boxes: **cookies**, **localStorage** and **sessionStorage**. They differ in two ways that matter: how long the data lives, and whether it is sent to the server.

Why care: "cookie vs localStorage vs sessionStorage?" is a common web question, and the follow-up is always "so where do you keep the login token?"

**The three boxes**

```js
// server response header:  Set-Cookie: sid=a7f3; HttpOnly
localStorage.setItem("theme", "dark");
sessionStorage.setItem("draft", "Hi Bob");
```

| | cookie | localStorage | sessionStorage |
|---|---|---|---|
| lives until | its expiry time | cleared by page or user | the tab closes |
| sent to the server | **automatically, every request** | never | never |
| read by page scripts | yes, unless `HttpOnly` | yes | yes |
| shared across | tabs of that site | tabs of that origin | one tab only |

An **origin** is scheme + host + port, such as `https://shop.example.com`.

**The key difference: what travels**

When the page requests `GET /cart`, the browser adds `Cookie: sid=a7f3` on its own. Nothing from localStorage or sessionStorage goes along. If the server needs one of those values, the page's JavaScript must read it and put it in the request itself, for example in an `Authorization` header.

**Where to keep a login token**

A **token** is a string that proves you logged in; whoever holds it is treated as you.

- In **localStorage**, any script running on the page can read it. If an attacker manages to inject a script, called XSS (cross-site scripting), the token can be copied and sent away.
- In a cookie marked **HttpOnly**, scripts cannot read it at all, and `Secure` keeps it on HTTPS. Because cookies travel automatically, also set `SameSite`, so requests started by other sites do not carry it.

So the usual answer is an HttpOnly, Secure, SameSite cookie for the token. Use localStorage for harmless things like a theme, and sessionStorage for per-tab state like a half-written message.

> Cookies are sent to the server automatically and live until they expire; localStorage persists until cleared and sessionStorage dies with the tab, and neither is ever sent by itself. Keep auth tokens in HttpOnly cookies, which scripts cannot read.
