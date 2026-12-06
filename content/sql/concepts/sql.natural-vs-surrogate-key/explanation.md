When you pick a primary key you have two kinds to choose from. A **natural key** is real-world data that already identifies the thing: an email, a passport number, a book's ISBN. A **surrogate key** is a meaningless number the database makes up just to identify the row, such as `id` 1, 2, 3.

Why care: "surrogate vs natural key?" is a common design question, and the wrong choice makes simple changes painful.

**Other tables copy the key.** An order records its customer by storing that customer's key. With email as the key, every order carries a copy of the email:

```sql
-- customers(email PRIMARY KEY, name)
-- orders(id, customer_email, amount)
-- 101 | asha@mail.com | 30.00
-- 103 | asha@mail.com |  8.00
```

**Real-world data changes.** Asha gets a new email. Now her customer row and both orders must change together. Miss one and that order points at no customer. If a foreign key guards the link, the database refuses the change until the orders are fixed.

**A surrogate never needs to change.** With `id` as the key, orders store `customer_id = 1`:

```sql
-- customers(id PRIMARY KEY, name, email)
-- orders(id, customer_id, amount)
UPDATE customers SET email = 'asha.k@mail.com' WHERE id = 1;
-- one cell changes; orders still point at customer 1
```

The id means nothing, so there is never a reason to edit it. It is also small and fast to compare.

**The catch.** A made-up id cannot spot a duplicate person. Nothing stops Asha signing up twice as customers 1 and 5. So keep the natural key as a rule too:

```sql
email TEXT NOT NULL UNIQUE
```

**Rule of thumb.** Use a surrogate primary key for most tables, and keep the natural key as a UNIQUE column, an alternate key. A natural key is fine as the primary key when it truly never changes, such as a country code.

> "A natural key is real data like an email; a surrogate is a meaningless id. I prefer a surrogate primary key because it never changes, so references stay stable, and I keep the natural key UNIQUE to block duplicates."
