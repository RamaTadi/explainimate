A **secret** is a value that grants access, such as a database password or an API key. The worst place for it is in your code: everyone with access to the repository can read it, it stays in the history forever, and changing it means a new release.

The fix is to keep the secret in a **managed secret store** and have the app **fetch it at runtime**, when it starts:

```python
import boto3, json
sm = boto3.client("secretsmanager")
secret = json.loads(sm.get_secret_value(SecretId="prod/orders/db")["SecretString"])
password = secret["password"]      # never written in the code
```

**How it stays safe.** The store encrypts the secret with a KMS key, so it is never kept in plain form. The app gets no password in its config; it gets an **IAM role** whose policy allows reading only that one secret. Every read is logged in CloudTrail. Apps usually cache the value for a while instead of fetching it on every request.

AWS has two stores, and interviews ask you to choose.

**AWS Secrets Manager** is built for secrets. Its key feature is **automatic rotation**: on a schedule, a small function creates a new password, sets it on the database and saves it as the new version of the secret. Apps that fetch the secret pick up the new value, and a leaked old password soon stops working. It can also share secrets with other accounts and copy them to other regions. You pay per secret per month.

**Systems Manager Parameter Store** is a general key-value store for configuration, with names arranged like paths such as `/prod/orders/db-url`. A value can be plain text or a **SecureString**, which is encrypted with KMS. The standard tier is free, but there is **no built-in rotation**: if you want new passwords, you build that yourself.

**Rule of thumb.** Database credentials and anything that should rotate go in Secrets Manager. Plain configuration (feature flags, URLs) and simple secrets that rarely change go in Parameter Store. Either way, the code holds only the secret's name, never its value.

> Never put secrets in code or images. Store them in Secrets Manager or Parameter Store, both encrypted with KMS, and fetch them at runtime with an IAM role. Secrets Manager adds automatic rotation at a per-secret cost; Parameter Store is cheaper and simpler, without rotation.
