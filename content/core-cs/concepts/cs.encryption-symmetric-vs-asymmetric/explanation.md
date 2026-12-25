**Encryption** scrambles a message with a **key** so that only someone with the right key can turn it back into the original. The scrambled text is called **ciphertext**. There are two families, and the difference is the number of keys.

Why care: "symmetric vs asymmetric?" is a classic security question, and "why does HTTPS use both?" tests the trade-off.

**Symmetric: one shared key**

Alice and Bob both hold the same secret key K.

```
Alice: encrypt("meet at 5", K) -> "Qm9!vT2z..."
Bob:   decrypt("Qm9!vT2z...", K) -> "meet at 5"
```

It is **fast**, so it is used for large amounts of data (AES is the common example). The problem: how does Bob get K in the first place? If Alice sends it over the network, an eavesdropper can copy it, and then read everything. This is the **key-sharing problem**.

**Asymmetric: a key pair**

Bob creates two linked keys:

- a **public key**, which he gives to anyone;
- a **private key**, which never leaves him.

What the public key locks, only the private key unlocks. Think of handing out open padlocks: anyone can snap one shut on a box, but only Bob has the key that opens it. Alice locks her message with Bob's public key. An eavesdropper may hold the same public key and the locked message, and still cannot read it.

It solves key sharing, but it is **much slower** than symmetric encryption, so it is not used for bulk data.

**HTTPS uses both**

1. At the start, browser and server use public-key math to agree on a fresh, random **session key**. It never crosses the network in readable form.
2. From then on, every byte is encrypted with that session key, using fast symmetric encryption.

So asymmetric solves "how do we share a key with a stranger?", and symmetric does the heavy lifting.

| | symmetric | asymmetric |
|---|---|---|
| keys | one shared secret | public + private pair |
| speed | fast | slow |
| hard part | sharing the key safely | — (that is what it solves) |

> Symmetric encryption uses one shared key: fast, but the key must be shared secretly. Asymmetric uses a public key to lock and a private key to unlock: solves key sharing but is slow. HTTPS uses asymmetric to agree on a session key, then symmetric for data.
