A **tenant** is one customer organisation using your software, for example one company on a shared project-management app. **Multi-tenancy** means many tenants share one running system: the same servers, the same code and often the same database.

**Why share?** One deployment to run and upgrade, and machines kept busy by many customers instead of idling per customer.

**Sharing creates two risks.**

**1. Data leaks between tenants.** In a shared database, every row carries a `tenant_id`, and every query must filter on it:

```sql
SELECT * FROM invoices WHERE tenant_id = 'acme' AND status = 'open';
```

Forget the filter once and one customer sees another's invoices. Teams guard this centrally: the tenant is taken from the logged-in user, never from the request body, and a shared data layer or the database's row-level security (rules that hide other tenants' rows) adds the filter automatically.

**2. Noisy neighbours.** A **noisy neighbour** is a tenant whose heavy use, such as a huge export, eats the shared CPU, connections or database time, so every other tenant slows down even though they did nothing different.

**Containing the noise.**
- **Per-tenant rate limits and quotas.** Each tenant gets its own budget, say requests per second or concurrent jobs. Past it, its extra requests are rejected with `429 Too Many Requests` or queued, and the others are unaffected.
- **Fair queuing.** Background work is taken from each tenant's queue in turn, so one tenant's 10,000 jobs don't sit in front of everyone else's 10.
- **Move the giant.** A tenant that is consistently huge gets its own resources.

**Isolation tiers.** How much you share is a dial:

| Model | What is shared | Isolation | Cost per tenant |
|---|---|---|---|
| **Pool** | everything; rows tagged by `tenant_id` | lowest | lowest |
| **Bridge** | app servers; separate schema or database per tenant | medium | medium |
| **Silo** | nothing; a dedicated stack per tenant | highest | highest |

Many products mix them: small tenants pooled, large ones siloed.

**What interviewers listen for**: how you stop one tenant's data or load from reaching another, and how you would *verify* it, such as per-tenant metrics and tests that try to read across tenants.

> Multi-tenancy means many customers share one system. Guard data with a tenant_id filter enforced centrally, and contain noisy neighbours with per-tenant limits, quotas and fair queues. Choose pool, bridge or silo isolation by trading cost against isolation.
