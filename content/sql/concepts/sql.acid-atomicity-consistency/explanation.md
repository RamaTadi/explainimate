**ACID** is the short name for the four guarantees a database gives a transaction: **A**tomicity, **C**onsistency, **I**solation and **D**urability. "What is ACID?" is a classic interview question. This lesson covers the first two; isolation and durability come next.

We use the bank example: `accounts(id, owner, balance)` with Asha 500 and Ben 200, and the rule `balance NUMERIC CHECK (balance >= 0)`: no account may go negative.

**Atomicity: all or nothing.** "Atomic" means "cannot be split". A transaction's changes happen **completely or not at all**.

```sql
BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 1;
-- the server crashes here
```

After the restart, Asha's balance is 500 again. The debit was never committed, so the database undoes it. You never find a transfer that is half applied.

**Consistency: from one valid state to another.** The database checks the rules you declared (constraints such as `CHECK`, `NOT NULL`, `UNIQUE` and foreign keys) on every change. A transaction can only end in a state where all of them hold.

```sql
BEGIN;
UPDATE accounts SET balance = balance - 600 WHERE id = 1;
-- ERROR:  new row for relation "accounts" violates check constraint "accounts_balance_check"
```

Asha has only 500, so the change would make her balance -100. The statement is **refused**, and in PostgreSQL the whole transaction is now failed: the only way forward is `ROLLBACK`. Balances stay 500 and 200. Atomicity and consistency work together here: a broken step takes the whole transaction down with it.

**The part people miss.** The database can only enforce rules it **knows about**. "Money is moved, not created" (the total stays 700) is not a constraint; it holds only because your transaction debits and credits the **same** amount. If the code credits Ben 1,000, every declared rule passes and the data is still wrong. So consistency is shared: the database enforces declared constraints, and your transactions must be correct.

**Judgment for interviews:** put important rules **in the database** as constraints where you can, because then every application and every script obeys them, not only the code path you tested.

> "Atomicity: a transaction's changes all happen or none do; a crash midway is rolled back. Consistency: every transaction moves the database from one valid state to another; any change that breaks a declared constraint is refused and the transaction rolls back. Rules the database doesn't know about are the application's job."
