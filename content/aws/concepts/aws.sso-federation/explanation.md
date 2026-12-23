**Federation** means AWS does not keep its own list of people and passwords. Instead it **trusts another identity system** to say who someone is, and then hands that person a temporary IAM role (an AWS identity whose permissions come with short-lived keys).

**The problem it solves.** A company has 200 employees and 5 AWS accounts. Creating an IAM user (a permanent AWS login) for each person in each account means up to 1,000 passwords and key sets to manage. When someone leaves, every one must be found and deleted. Missing one leaves an open door.

**For employees: IAM Identity Center.** The company already has an **identity provider** (IdP): the system holding staff logins, such as its company directory.

1. Priya signs in once with her company login and MFA (a second proof, such as a phone code). This is **single sign-on** (SSO): one login for many systems.
2. Identity Center shows the AWS accounts and **permission sets** (bundles of permissions, such as "read only") her group may use.
3. She picks one and receives **temporary credentials** for a role in that account.

When Priya leaves, IT disables her in the company directory. Her next sign-in fails, in every AWS account at once. Nothing in AWS has to be cleaned up.

**For your app's customers: Cognito.** Customers of your shopping app are not employees and should never be IAM identities. **Amazon Cognito** gives your app ready-made sign-up, sign-in, password reset and "sign in with Google":

- A **user pool** stores the app's users and, after sign-in, issues **tokens** (signed proofs of who the user is) that your app and API check.
- An **identity pool** can exchange those tokens for limited temporary AWS credentials, for example so a mobile app can upload a photo straight to S3.

**Choosing.**

| who | use |
|---|---|
| employees, many accounts | IAM Identity Center |
| your app's end users | Cognito |
| a few programs that cannot use roles | IAM users (avoid for humans) |

> Federation lets AWS trust an existing identity system and hand out temporary roles instead of IAM users. Employees sign in once through IAM Identity Center; app customers sign in through Cognito; IAM users are a last resort.
