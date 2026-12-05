A database stores its data in **tables**. A table is a named grid that holds one kind of thing: a `customers` table holds customers, an `orders` table holds orders.

Why care: every SQL query reads from and writes to tables, and "what is a table, a row and a column? What is a record and a field?" is often the very first database interview question.

Here is the small shop database these lessons use, starting with its `customers` table:

| id | name | city   |
|----|------|--------|
| 1  | Asha | Pune   |
| 2  | Ben  | London |
| 3  | Chen | Pune   |
| 4  | Dana | Austin |

**Columns** run top to bottom. Each column is one **attribute**, one fact you record about every customer: `id`, `name`, `city`. A column has a name and a **data type**, the kind of value it may hold (whole numbers for `id`, text for `name`). Every row has every column. Columns are also called **fields**.

**Rows** run left to right. Each row is one **record**: one customer, with one value for each column. The second row *is* Ben: id 2, name Ben, city London. Adding a customer adds a row; the columns stay the same.

A **cell** is where one row meets one column: Ben's city, `London`. People also call that value a field, so "record vs field" in an interview means "a whole row vs a single value in it".

**Structure and data are separate.** The list of columns and their types is the table's **structure**, also called its **schema**, and it rarely changes. The rows are the **data**, and they come and go all the time. This is the big difference from a spreadsheet, where any cell can hold anything.

Two more rules worth knowing early: rows have **no built-in order** (a query asks for an order if it needs one), and each row should be identifiable, which is why tables usually have an `id` column.

The shop's second table, `orders`, has columns `id`, `customer_id`, `amount` and `ordered_on`; there, one row is one order.

> "A table stores one kind of thing. Columns are the attributes, each with a name and a data type, shared by every row. A row is one record, one instance of that thing. A cell is one value: that record's field for that column."
