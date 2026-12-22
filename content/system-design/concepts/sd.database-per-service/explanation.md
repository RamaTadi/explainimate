When a team splits an app into microservices, it is tempting to keep one shared database that every service reads and writes. **Database per service** is the rule that says don't: **each service owns its data**. Only the owning service touches its tables; everyone else asks that service.

**Why sharing a database breaks microservices.** Say the orders service reads the `users` table directly to find a customer's email:

```sql
-- inside the orders service
SELECT email FROM users WHERE id = 7;
```

Now the users team renames `email` to `email_address`. Their code is updated, but the orders service starts failing. With a shared database:
- **Schema changes need everyone's agreement.** A table's layout has become a hidden contract between teams.
- **Services can't deploy independently.** A database change may have to ship together with several services.
- **Load leaks across services.** One service's heavy query slows the others on the same database.

**With database per service.** Users has its own database; orders has its own. When orders needs an email, it calls the users service's **API**, its published interface:

```text
GET /users/7      ->  {"id": 7, "email": "ana@example.com"}
```

The users team can rename columns, split tables or even switch database type, as long as the API response stays the same. The API is the contract, and it is visible and versioned.

**The second way to reach data: a local copy.** If orders needs emails very often, it can keep its own copy. Users publishes an event such as `user-updated` whenever a user changes, and orders updates its copy. Reads are fast and keep working when users is down, but the copy can be briefly out of date.

**What it costs.**
- **No joins across services.** "Orders with customer names" means calling the users API or keeping a copy, not one SQL `JOIN`.
- **No single transaction.** Changing data in two services can't be one database transaction; you need patterns such as a **saga**, a chain of local steps with undo steps if one fails.
- **Duplicated data** to keep in sync.

If two services constantly need each other's tables, they may really be one service.

> Each service owns its database, and other services reach that data only through its API or its events. That lets teams change schemas and deploy independently, at the cost of no cross-service joins or transactions, so you compose via APIs, keep local copies, or use sagas.
