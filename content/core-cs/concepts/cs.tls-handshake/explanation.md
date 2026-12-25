**HTTPS** is ordinary HTTP sent inside **TLS** (Transport Layer Security), a layer that encrypts the bytes and proves who the server is. Plain HTTP travels as readable text: anyone on the path (the café Wi-Fi, a router) can read or change it.

Why care: "How does HTTPS work?" and "What happens in a TLS handshake?" are standard questions, and the answer ties together everything about encryption and certificates.

**Three goals.** TLS gives you **confidentiality** (nobody else can read the traffic), **integrity** (nobody can change it unnoticed) and **authentication** (you are really talking to `bank.example`).

**The handshake**, which runs right after the TCP handshake:

1. **ClientHello.** The client lists the encryption methods it supports and sends its half of a **key exchange**, called a *key share*.
2. **ServerHello.** The server picks a method and sends its own key share. From the two shares, each side computes the **same shared secret**. Someone who copied both shares off the wire still cannot compute it; that is the maths of key exchange (Diffie-Hellman).
3. **Certificate and signature.** The server sends its certificate ("this public key belongs to bank.example", signed by a certificate authority) and signs the handshake with its private key.
4. **The client checks**: the certificate is signed by an authority it trusts, the name matches the site, it has not expired, and the signature verifies with the certificate's public key. Only the real owner of the private key could have made that signature.
5. **Finished.** Each side sends an encrypted summary of the whole handshake, so any tampering with the hellos is detected.

Then the HTTP request and response flow, encrypted with **symmetric keys** (one shared key for both directions) derived from the shared secret. Public-key maths is used only during the handshake, because symmetric encryption is far faster for bulk data.

**Why a man in the middle fails.** An attacker can relay the hellos, but cannot present a valid certificate for `bank.example` together with a matching signature, so the browser stops with a warning.

Modern TLS needs one round trip for the handshake on top of TCP's.

> HTTPS is HTTP over TLS. The client and server exchange key shares to agree on a secret nobody else can compute, the server proves its identity with a CA-signed certificate and a signature over the handshake, and then all traffic is encrypted with fast symmetric keys.
