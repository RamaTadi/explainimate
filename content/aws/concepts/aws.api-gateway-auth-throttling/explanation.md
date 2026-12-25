An API on the internet will be called by people you don't know, sometimes very fast. API Gateway can stop both problems **before your function runs**, so you don't pay for or debug requests that should never have reached it.

**Gate 1: who is calling (authorisation).** Each route can have an **authoriser**, a check that runs first:
- **IAM authorisation**: the request must be signed with AWS credentials. Good for other AWS services or apps that hold an IAM role.
- **JWT or Cognito authoriser**: the request carries a **token**, a signed proof the user received when they signed in (for example from a Cognito user pool). The gateway checks the signature and expiry.
- **Lambda authoriser**: your own small function inspects the request and returns allow or deny. Its answer can be **cached** for a while, so it does not run on every call.

No valid credentials gets `401 Unauthorized`; valid but not allowed gets `403 Forbidden`.

**Gate 2: how often (throttling).** API Gateway limits request rates like a **token bucket**:
- The bucket holds up to the **burst** size in tokens, and refills at a steady **rate** per second.
- Each request takes one token. A request that finds the bucket empty gets `429 Too Many Requests`.

```text
illustrative: rate = 2 per second, burst = 5
7 requests at once   -> 5 pass, 2 get 429
steady 2 per second  -> all pass
```

So short spikes up to the burst are absorbed, while sustained traffic above the rate is cut. Limits exist for the whole account in each Region, can be set lower per stage or route, and REST APIs can give each client its own limit through a **usage plan** tied to an **API key**. An API key identifies a client for limits and quotas; it is not a security check by itself.

**Stages.** A **stage** is a named deployment of the API, such as `dev` or `prod`, with its own URL and its own settings, including throttling. You test in `dev`, then deploy the same API to `prod`.

> I secure the API in the gateway: an IAM, JWT/Cognito or Lambda authoriser rejects callers with 401 or 403 before any code runs. Throttling is a token bucket with a rate and a burst; excess requests get 429. Usage plans give per-client limits, and stages separate dev from prod.
