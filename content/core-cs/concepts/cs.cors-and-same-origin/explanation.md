The **same-origin policy** is a rule built into every browser: a web page may *send* requests to any site, but its scripts may only *read* the responses that come from its own **origin**.

Why care: "what is CORS and why does it exist?" is a standard web question, and the error "blocked by CORS policy" confuses almost every beginner.

**What is an origin?**

An origin is three pieces of a URL: **scheme + host + port**. Change any one and it is a different origin.

```
page:  https://app.example        (port 443 by default)
https://app.example/cart          same origin
http://app.example                different scheme
https://api.example               different host
https://app.example:8443          different port
```

**Send yes, read no**

Across origins, a page may still embed an image, a script or a stylesheet, and submit a form. What it may not do is let its script **read** the reply of a cross-origin `fetch`.

**CORS: the header exchange that relaxes the rule**

CORS (cross-origin resource sharing) is a set of HTTP headers.

1. The script on `app.example` calls `fetch("https://api.example/me")`.
2. The browser adds `Origin: https://app.example` to the request.
3. The server answers. If the reply contains `Access-Control-Allow-Origin: https://app.example`, the browser hands it to the script.
4. If that header is missing, the browser hides the reply and logs a CORS error. Note: the server **did** receive the request and answer it.

For requests that could change data in unusual ways, such as `PUT`, `DELETE` or a JSON body, the browser first sends a **preflight**: an `OPTIONS` request asking "may app.example send a PUT?". The real request goes only if the server's answer allows it.

**Why it exists**

Your browser holds your bank's login cookie. Without the policy, a script on any site you visit could fetch your bank page with that cookie and read your balance. The rule keeps each site's data away from other sites' scripts.

**Who enforces it**

Only the browser. `curl` or another server ignores CORS entirely, so it protects users' browsers, not your API. The API still needs real authentication.

> The same-origin policy lets a page's script read responses only from its own scheme, host and port. CORS relaxes it: the browser sends Origin, and the server opts in with Access-Control-Allow-Origin. The browser enforces it, not the server.
