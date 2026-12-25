A **data mart** is a small slice of a data warehouse for one team or subject: a sales mart, a finance mart, a marketing mart. It holds only the tables that team needs.

Why care: "What is a data mart and how is it different from a warehouse?" is a common fresher question, and the follow-up is usually about why marts should come from the warehouse.

**The problem it solves.** A company warehouse can hold hundreds of tables: orders, refunds, web sessions, stock levels, supplier invoices. A sales analyst needs only a handful of them. Searching the whole warehouse for "the right revenue table" is slow and error-prone.

**What a mart is.** Take the tables one subject needs and give that team its own shelf:

```text
sales mart:    orders, customers, products, sales_targets
finance mart:  payments, invoices, costs, refunds
```

A mart can also add tables shaped for that team, such as revenue per month, already totalled. It can be a separate small database, or simply a **schema** (a named group of tables) inside the warehouse. Either way, the team sees a small, simple set of tables built for its questions.

**Where marts get their data.** The safe design copies each mart **from the warehouse**. The warehouse already holds cleaned, combined data with one agreed definition of each number, such as what counts as revenue. Every mart inherits it.

The risky design builds a mart **straight from a source system**, skipping the warehouse. Say finance loads payments directly and does its own cleaning. Finance then reports one revenue figure for the month and sales another, and the meeting is spent arguing about whose number is right. Marts built this way drift apart over time.

**Rule of thumb:** one warehouse holds the cleaned truth; marts are team-sized views of it. If two marts need the same number, it should be defined once, in the warehouse.

> A data mart is a small, subject-focused slice of the warehouse for one team, such as sales or finance. Building marts from the warehouse keeps every team on the same cleaned data and definitions; marts fed directly from sources drift and disagree.
