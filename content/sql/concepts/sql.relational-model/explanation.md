A **relational database** keeps different kinds of things in different tables and connects them by **matching values**. The software that runs one is an **RDBMS**, a *relational database management system*.

Why care: almost every business system is built this way, and interviews open with "what is an RDBMS?" and "what is the difference between SQL and MySQL?"

**The problem it solves.** Imagine recording orders in one big sheet, copying the customer's name and city onto every order. Asha has two orders, so "Asha, Pune" is written twice. When Asha moves to Mumbai, both rows must change. Miss one and the data contradicts itself: is Asha in Pune or Mumbai?

**The relational answer: store each fact once.** Split the data into two tables:

`customers`

| id | name | city   |
|----|------|--------|
| 1  | Asha | Pune   |
| 2  | Ben  | London |
| 3  | Chen | Pune   |

`orders`

| id  | customer_id | amount |
|-----|-------------|--------|
| 101 | 1           | 30.00  |
| 102 | 3           | 12.50  |
| 103 | 1           | 8.00   |
| 104 | 2           | 45.00  |

Each order stores only `customer_id`, the `id` of the customer who placed it. Order 104 has `customer_id` 2, so it belongs to Ben. That matching value **is** the link: there are no hidden pointers, just equal values in two columns.

Now Asha's city lives in exactly one row. Change it once and every one of her orders sees the new city, because they all point to the same customer row. When you need data from both tables together, SQL **joins** them back by matching `orders.customer_id` to `customers.id` (joins get their own lessons).

The `id` column that identifies each row is called a **primary key**, and a column such as `customer_id` that points at another table's key is a **foreign key**; both are covered in later lessons. (The name "relational" comes from mathematics, where a table is called a *relation*.)

**SQL vs MySQL.** SQL is the *language*. PostgreSQL, MySQL, SQL Server and SQLite are RDBMS *products* that understand it.

> "A relational database stores each kind of thing in its own table and links rows by matching key values, so every fact lives in one place. An RDBMS such as PostgreSQL or MySQL manages it; SQL is the language used to query it."
