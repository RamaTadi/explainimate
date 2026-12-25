Securing data means protecting it in three places: while it moves over the network, while it sits in storage, and when someone asks to read it. Each place has its own defence.

Why care: "How do you secure data in a lake?" is a standard question, and a good answer names all three, not just "we use passwords".

**Encryption** means scrambling data with a secret value called a **key**, so it looks like random characters to anyone without that key. Only someone holding the key can turn it back into the original.

**1. In transit (moving over the network).** When a pipeline copies rows from the app database to the lake, the bytes cross networks you do not control. Without encryption, anyone listening on the way can read `alice@example.com`. With **TLS** (Transport Layer Security, the same protection behind `https`), they only see scrambled bytes.

**2. At rest (stored on disk).** Files in the lake and warehouse are stored encrypted. If someone copies a disk or a file directly, they get scrambled data. The keys are kept in a separate **key management service**, so stealing the data alone is not enough.

**3. Access control (who may read).** Two checks happen on every request:
- **Authentication**: proving who you are, for example logging in.
- **Authorization**: checking what you are allowed to do, using **grants** given to roles.

```sql
GRANT SELECT ON sales TO analyst;
-- analyst:  SELECT * FROM sales;   -> rows returned
-- intern:   SELECT * FROM sales;   -> ERROR: permission denied for table sales
```

**The key insight.** These defences protect against different things. Encryption at rest does not stop the intern: the warehouse decrypts data for any query it allows, so to a logged-in user the data simply looks normal. Only the missing grant stops them. Likewise, a correct grant does nothing for a stolen disk; only encryption does.

**Good habits.** Give each role the smallest set of grants its job needs (**least privilege**), turn on encryption in transit and at rest everywhere, keep keys separate from data, and log every access.

> I secure data in three layers: TLS encryption in transit, encryption at rest with keys in a separate key service, and access control, meaning authentication plus least-privilege grants per role, with every access logged. Each layer stops a different threat.
