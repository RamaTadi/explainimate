**OAuth 2.0** is the standard way to let one app use your account at another service **without giving it your password**. "Sign in with…" buttons are built on it.

**Why care:** before OAuth, an app that wanted your photos asked for your password, and then could do anything as you, forever. OAuth gives it a limited, revocable key instead.

**Four parties.** You (in your browser); the **app** that wants access, say a photo-printing site; the **provider**, the service that holds your account and handles login; and the provider's **API** that serves your photos.

**The authorization code flow:**

```
1. app -> your browser -> provider:  client_id=printshop, scope=photos.read
2. you log in AT THE PROVIDER and click "Allow: read your photos"
3. provider -> your browser -> app:  ?code=x7Kp...   (one-time, short-lived)
4. app server -> provider:           code + app's secret  ->  access token
5. app -> API:                       Authorization: Bearer <access token>
```

A **scope** is the permission asked for, such as "read photos". The **access token** is the limited key; it allows only that scope, expires, and you can revoke it at the provider at any time.

**Why a code first, not the token?** Steps 1 and 3 go through your browser. Browser addresses leak into history, logs and other sites. So the browser only ever carries a **code**: it works once, expires within minutes and is useless without the app's secret. The swap for the real token in step 4 happens server to server, out of sight. Apps that cannot keep a secret, such as phone apps, use a one-time proof value called PKCE (proof key for code exchange) instead.

The password goes only to the provider in step 2. The app never sees it.

**OAuth vs OpenID Connect.** OAuth answers "may this app access that API?" It is **authorization**. It does not tell the app who you are. **OpenID Connect** (OIDC) is a thin layer on top: the provider also returns an **ID token**, a signed JWT with your user id and email. That **authentication** result is what "Sign in with…" uses to log you into the app.

> OAuth 2.0 lets an app act on your account with a limited token instead of your password: you approve at the provider, the app gets a one-time code via the browser and swaps it server-side for an access token. OpenID Connect adds an ID token for login.
