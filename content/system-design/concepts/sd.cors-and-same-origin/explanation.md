Browsers stop a web page from **reading** responses that come from a different site, unless that site says it is allowed. The rule is the **same-origin policy**; the way a server says "allowed" is **CORS** (cross-origin resource sharing).

**Why care:** "blocked by CORS policy" is one of the first errors every web developer meets, and the fix is on the server, not in the page.

**What is an origin?** An **origin** is three parts of a URL: scheme (`https`), host (`app.example`) and port. Change any one and it is a different origin.

```
page origin: https://app.example
https://app.example/cart     same origin
http://app.example           different (scheme)
https://api.example          different (host)
https://app.example:8443     different (port)
```

**What happens.** A page from `https://app.example` runs `fetch("https://api.example/balance")`.

1. The browser sends the request with a header `Origin: https://app.example`.
2. The server answers.
3. The browser checks the answer for `Access-Control-Allow-Origin: https://app.example`. If it is there, the page's script gets the data. If not, the browser hides the response from the script and logs a CORS error.

Note step 2: for a simple request **the server did receive it** and may have acted on it. The browser only blocked the page from reading the answer.

**Why browsers do this.** You are logged in to your bank, so your browser holds its cookies. Without the same-origin policy, any site you visit could quietly fetch your bank pages with those cookies and read your balance. The policy keeps each site's data away from other sites' scripts.

**Preflight.** For riskier requests, such as `PUT` or `DELETE`, a JSON body or custom headers, the browser first sends an `OPTIONS` request asking "may app.example send this?". The real request goes only if the server's answer allows it.

**The fix:** configure the API server to return `Access-Control-Allow-Origin` for the specific origins you trust. Avoid a blanket `*` when the request carries cookies or tokens.

CORS is enforced **only by browsers**. Tools like `curl` and other servers ignore it, so it is never a replacement for authentication on your API.

> The same-origin policy stops a page reading responses from another origin (scheme, host, port). CORS lets a server opt in by returning Access-Control-Allow-Origin. The browser enforces it, and the request may still reach the server.
