A **digital signature** proves two things about a message: *who* sent it, and that *nothing changed* on the way. A **certificate** uses a signature to prove that a public key really belongs to a website.

Why care: "what is a digital certificate?" and "what does a certificate authority do?" come up in every HTTPS discussion.

**Signing**

Alice sends her bank `pay Bob 100`.

1. She hashes the message. A **hash** is a short fingerprint, here `514cb056…`; change one character and it changes completely.
2. She **signs the hash with her private key**. The result is the **signature**, sent along with the message.

**Verifying**

1. The bank hashes the message it received.
2. It uses Alice's **public key** to check the signature against that hash.

If it checks out, only Alice's private key could have made it, and the message is exactly what she signed. If an attacker changes it to `pay Eve 900`, the hash becomes `743377d9…`, the check fails, and the bank rejects it.

A signature does not hide the message. Secrecy is encryption's job; signatures give **authenticity and integrity**.

**The gap: whose public key is it?**

Verification is only as good as the public key you use. When your browser visits `bank.example`, an attacker in the middle could hand it the attacker's own public key and claim it is the bank's.

**Certificates and certificate authorities**

A **certificate** is a small document that says:

```
name:        bank.example
public key:  (the bank's public key)
valid until: a date
signed by:   a certificate authority
```

A **certificate authority** (CA) is an organisation that checks who controls a domain, then signs its certificate with the CA's private key.

Your browser and operating system ship with a list of trusted CA public keys, the **trust store**. When you connect, the browser:

1. checks the CA's signature on the certificate, often through a chain: root CA, then an intermediate CA, then the site;
2. checks that the name matches the site you asked for;
3. checks the certificate has not expired.

Only then does it trust the bank's public key, which HTTPS uses to set up the encrypted connection.

> A digital signature is a hash signed with a private key; anyone with the public key can verify sender and integrity. A certificate binds a name to a public key and is signed by a CA the browser already trusts.
