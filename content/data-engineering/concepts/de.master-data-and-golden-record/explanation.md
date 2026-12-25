**Master data** is the small set of core things a business shares across systems: customers, products, suppliers. The trouble is that every system keeps its own copy. **Entity resolution** works out which records describe the same real customer, and the result is merged into one **golden record**.

Why care: "How do you build a single customer view?" is a common mid-level question, and wrong merges cause real harm, such as one customer seeing another's orders.

**The problem.** Three systems, three ids, one person:

```text
source  id    name      email           phone     city    updated
shop    S17   Asha Rao  asha@Mail.com   NULL      Pune    01-10
crm     C902  A. Rao    asha@mail.com   555-0101  Mumbai  06-02
billing B55   Asha Rao  NULL            555-0101  Mumbai  04-20
```

There is no shared key to join on, and the names do not even match exactly. Simple deduplication by key cannot help.

**Step 1: normalise, then match.** Lower-case emails, strip spaces from phones. Now shop and CRM share an email, and CRM and billing share a phone. Matches chain, so all three records are one customer.

**Step 2: merge with survivorship rules.** A **survivorship rule** decides, per field, which value wins: the most complete name ("Asha Rao" beats "A. Rao"), the most recently updated city (Mumbai), and any non-empty email and phone.

```text
master_id  name      email          phone     city
M1         Asha Rao  asha@mail.com  555-0101  Mumbai
```

**Step 3: keep a cross-reference.** A small table maps every source id to the master id: S17, C902 and B55 all point to M1. Orders from the shop and invoices from billing can now be joined to one customer.

**What goes wrong.**
- **False merges:** two different people named Asha Rao merged into one. This is worse than a missed match, so never match on name alone. Use strong identifiers and send unsure matches to a person for review.
- **Missed matches:** one customer split into two, so counts are inflated.

> Master data management matches records from different systems that describe the same entity, using normalised identifiers like email and phone, merges them into a golden record with per-field survivorship rules, and keeps a cross-reference from every source id to the master id.
