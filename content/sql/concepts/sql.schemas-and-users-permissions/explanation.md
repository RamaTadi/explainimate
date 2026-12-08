A database is shared by many people and programs, so it needs two things: a way to **group** tables, and a way to say **who may do what** with them.

Why care: "What is a schema?" and "What do GRANT and REVOKE do?" are common fresher questions, and least privilege comes up in every security discussion.

**Schemas.** A **schema** is a named group of tables inside a database, like a folder. You name a table as `schema.table`:

```sql
CREATE SCHEMA sales;
SELECT * FROM sales.orders;
SELECT * FROM public.orders;   -- a different table
```

Two schemas can each have a table called `orders`; the schema name tells them apart. `public` is the default schema in PostgreSQL: if you write just `orders`, it is usually looked up there. Teams use schemas to separate areas such as sales and finance.

**Users and rights.** In PostgreSQL a user is a **role** that is allowed to log in. A new role can connect, but it cannot read other people's tables:

```sql
CREATE ROLE analyst LOGIN PASSWORD '...';
-- as analyst:
SELECT * FROM sales.orders;
-- ERROR:  permission denied for schema sales
```

**GRANT** gives a role one kind of right on one object. Rights are separate: `SELECT` (read), `INSERT`, `UPDATE`, `DELETE`. To read a table in a schema, the role needs to be let into the schema (`USAGE`) and allowed to read the table:

```sql
GRANT USAGE ON SCHEMA sales TO analyst;
GRANT SELECT ON sales.orders TO analyst;
```

Now `analyst` can read `sales.orders`, and nothing more. `SELECT * FROM sales.refunds;` still fails with `permission denied for table refunds`, and so does `DELETE FROM sales.orders ...` with `permission denied for table orders`, because only reading was granted.

**REVOKE** takes a right back:

```sql
REVOKE SELECT ON sales.orders FROM analyst;
```

and the next read fails again.

**Least privilege.** Give each user, and each application, only the rights its job needs. A reporting tool gets `SELECT`, never `DELETE` or `DROP`. Then a bug, a leaked password or a SQL injection can do far less damage. In practice you grant rights to a **group role** (say `reporting`) and add people to it, instead of granting to each person.

> A schema is a named group of tables inside a database. GRANT gives a role a specific right, such as SELECT, on a specific object, and REVOKE removes it. I follow least privilege: every user and app gets only the rights its job needs.
