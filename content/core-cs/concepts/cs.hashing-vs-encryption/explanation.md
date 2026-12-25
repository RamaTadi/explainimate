**Hashing** and **encryption** both turn readable data into gibberish. The difference is whether you can turn it back. A hash is **one-way**: there is no way back. Encryption is **two-way**: with the right **key** (a secret value) you get the original back.

Why care: "hashing vs encryption?" and "why salt passwords?" are standard security questions, and mixing them up is a classic way to leak passwords.

**Hashing: a fixed-length fingerprint**

```python
import hashlib
hashlib.sha256(b"hunter2").hexdigest()
# 'f52fbd32b2b3b86ff88ef6c490628285f482af15ddcb29541f94bcf526a3f6c7'
hashlib.sha256(b"hunter3").hexdigest()
# 'fb8c2e2b85ca81eb4350199faddd983cb26af3064614e737ea9f479621cfa57a'
```

- **Same input, same hash**, every time.
- **Fixed length**: two letters or a whole book, SHA-256 always gives 64 hex characters.
- **A tiny change scrambles everything**: one letter differs, the hash looks unrelated.
- **No key and no reverse**: you cannot compute "hunter2" from the hash.

Use it to **check** data without keeping it: compare file fingerprints, or verify a password by hashing what the user typed and comparing it to the stored hash.

**Encryption: locked with a key**

Encryption scrambles a message with a key; decrypting with the key brings the exact message back. Use it for data you must **read again**: chat messages, files on disk, web traffic over HTTPS.

**Passwords: hash them, and add salt**

A server never needs your password back, only to check it, so it stores a hash, not an encrypted copy. If an encryption key leaked, every password would leak with it.

Plain hashes have one weakness. Two users with the same password get the **same hash**, and attackers keep precomputed tables of hashes for common passwords. The fix is a **salt**: a random value generated for each user and stored next to the hash. The server hashes salt plus password, so equal passwords get different hashes, and precomputed tables stop working.

In practice, use a deliberately **slow** password-hashing function such as bcrypt or Argon2. It adds the salt for you and makes every guess expensive.

> A hash is a one-way, fixed-length fingerprint with no key, used to verify data like passwords. Encryption is reversible with a key, used for data you must read back. Store passwords as salted, slow hashes, so equal passwords differ and precomputed tables fail.
