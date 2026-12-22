A service should never store your password. It stores a **salted, slow hash** of it instead, so a stolen database does not reveal anyone's password.

**Why care:** databases leak. People reuse passwords, so a leaked password often unlocks their email and bank too. How passwords are stored decides how bad a leak is.

**Three ways to store "sunshine":**

```
plain text:      sunshine                -> a leak shows it directly
plain hash:      a941a4c4...             -> same for every user who picked it
salt + slow hash: salt=a1b2c3d4, ab03825b...  -> unique per user, costly to guess
```

A **hash** is a one-way function: it turns any input into a fixed-length fingerprint, and there is no way to run it backwards. That is why hashing, not encryption, fits passwords: encryption can be undone by anyone who steals the key.

**Why a plain hash is not enough.** The same password always gives the same hash. An attacker builds a lookup table once: the hashes of millions of common passwords. Then every stolen hash that matches the table is cracked instantly.

**The salt.** A **salt** is a random value made for each user when they set a password. The server hashes salt + password and stores the salt in plain text next to the hash. Alice and Bob can both pick "sunshine" and still get different hashes. A precomputed table is now useless: the attacker must guess for each user separately.

**The slow hash.** Attackers guess offline, on their own machines, as fast as the hash allows. Ordinary hash functions are built to be fast. Password hash functions such as bcrypt, scrypt and Argon2 are built to be slow on purpose, with a cost setting you can raise as computers get faster. Each guess becomes expensive.

```python
import hashlib, hmac, os
salt = os.urandom(16)                     # new random salt per user
stored = hashlib.scrypt(b"sunshine", salt=salt, n=2**14, r=8, p=1)
# at login: same salt, same settings, then compare
attempt = hashlib.scrypt(b"sunshine", salt=salt, n=2**14, r=8, p=1)
print(hmac.compare_digest(attempt, stored))   # True
```

**At login** the server never recovers the password. It hashes what you typed with your stored salt and checks the two hashes match.

> Store only a slow, salted hash: a random salt per user so equal passwords hash differently and lookup tables fail, and a slow function like bcrypt or Argon2 so each guess is costly. At login, rehash with the stored salt and compare.
