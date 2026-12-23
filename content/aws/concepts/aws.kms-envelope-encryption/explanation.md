KMS keeps its keys inside and makes you send data to it. That works for a password, but KMS only encrypts a few kilobytes per call, and shipping a large file across the network to KMS and back would be slow. **Envelope encryption** solves this: use two keys, one locking the other.

1. Ask KMS for a fresh **data key**. KMS returns it twice: in **plain form**, and **encrypted** under your KMS key.
2. Encrypt the big file **locally** with the plain data key.
3. Throw the plain data key away. Store the **encrypted data key next to the encrypted file**. That pair is the "envelope".

```python
import boto3, os
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
kms = boto3.client("kms")
dk = kms.generate_data_key(KeyId="alias/orders-key", KeySpec="AES_256")
nonce = os.urandom(12)                       # a random value the cipher needs
blob = AESGCM(dk["Plaintext"]).encrypt(nonce, big_file, None)
save(blob, nonce, dk["CiphertextBlob"])     # encrypted data key travels with the data
```

**To read it**, send only the small encrypted data key to KMS `Decrypt`, get the plain data key back, and decrypt the file locally.

**Why it is the standard design.**
- The large data never leaves your machine; only a tiny key goes to KMS, once per file.
- The KMS key, often called the **master key**, still never leaves KMS. A stolen envelope is useless without permission to call `Decrypt`.
- Each file has its own data key, so one exposed data key exposes one file.

S3 with SSE-KMS, EBS and most AWS services do exactly this for you.

**Who can use a KMS key?** Every KMS key has one **key policy**, a resource-based policy attached to the key. KMS is stricter than most services: an IAM policy on a role is **not enough on its own**. The key policy must either name the role directly, or contain a statement allowing the whole account, which tells KMS "IAM policies in this account may grant access". For another account, both sides must agree: the key policy allows that account, and that account's IAM policy allows its role.

> Envelope encryption: KMS issues a data key, the data is encrypted locally with it, and only the data key, encrypted under the KMS key, is stored beside the data. Big data stays local, the master key never leaves KMS, and the key policy gates every decrypt.
