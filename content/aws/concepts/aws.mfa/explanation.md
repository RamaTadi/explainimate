**MFA** (multi-factor authentication) means a sign-in needs **two different kinds of proof** instead of one. In AWS you turn it on for a user, and from then on a correct password is not enough to get in.

**The kinds of proof (factors).**

- Something you **know**: a password.
- Something you **have**: your phone running an authenticator app, or a hardware security key (a small USB or tap device).

What matters is that the two proofs are of *different kinds*. Two passwords are not MFA, because both can be stolen the same way.

**How a sign-in works with MFA.**

```
1. Enter user name and password      -> correct
2. Prompt: "Enter the MFA code"
3. Open the app on your phone: 482 913
4. Type it in                         -> signed in
```

The app shows a **one-time code** that changes every few seconds. It is computed from a secret stored on your phone when you set MFA up, together with the current time, so AWS can check it without the code ever being sent to you. An old code is useless soon after it appears.

**Why it stops a stolen password.** Passwords leak all the time: reused on another site that was breached, typed into a fake login page, written on a note. With MFA on, an attacker who has the password reaches step 2 and stops, because they do not have your phone or key.

**Securing the root account.** The root user (the all-powerful identity created with the account) needs it most:

1. Set a long, unique password.
2. Turn on MFA for root. A hardware key is the strongest choice, because it cannot be tricked by a fake login page.
3. Then require MFA for every human user who signs in.

**Trade-off.** MFA adds a few seconds to each sign-in and you must plan for a lost phone (a second registered device or a recovery process). That cost is small next to an account taken over with one leaked password.

> MFA requires two different kinds of proof, something you know and something you have. A stolen password alone then fails at the second prompt. Turn it on for root first, then for every human user.
