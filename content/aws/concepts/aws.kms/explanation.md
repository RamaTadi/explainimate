**Encryption** scrambles data with a secret value called a **key**, so that only someone holding the key can turn it back into readable data. **Encrypting at rest** means the data is stored scrambled, so a stolen copy of the disk is useless.

That moves the problem: where do you keep the key? If it sits in a config file next to the data, a thief who copies one copies both.

**AWS KMS** (Key Management Service) solves this by keeping keys for you inside its own hardened servers. A **KMS key** is identified by an ID, but its **key material** (the secret bytes) **never leaves KMS** in readable form. You never download it. Instead you send data to KMS and ask it to do the work:

```python
import boto3
kms = boto3.client("kms")
out = kms.encrypt(KeyId="alias/orders-key", Plaintext=b"card ending 4242")
blob = out["CiphertextBlob"]          # scrambled bytes, safe to store
kms.decrypt(CiphertextBlob=blob)["Plaintext"]   # b'card ending 4242'
```

**Who may use the key?** Every KMS key has a **key policy**: a JSON policy attached to the key itself, saying which IAM roles or users may call `kms:Encrypt` or `kms:Decrypt`. A role that can read the stored ciphertext but is not allowed to use the key still sees only scrambled bytes. Every call to a key is also recorded in CloudTrail, the AWS audit log, so you can see who decrypted what and when.

**Encrypting S3 and EBS.** You rarely call KMS yourself for this. When you create an EBS volume (a disk for an EC2 server) or an S3 bucket, you tick "encrypt" and pick a KMS key. The service then calls KMS behind the scenes when it writes and reads, and your application code does not change. AWS can create and manage a key for each service for you (an **AWS managed key**), or you create your own (a **customer managed key**) when you want to control its policy and rotation.

**Rotation** means replacing the key material on a schedule. KMS can rotate a customer managed key automatically and keeps the older material, so data encrypted earlier still decrypts.

> KMS is AWS's managed key service: the key material never leaves it, so apps send data to KMS to encrypt or decrypt. A key policy controls who can use each key, every use is logged in CloudTrail, and S3 and EBS encrypt at rest by calling KMS for you.
