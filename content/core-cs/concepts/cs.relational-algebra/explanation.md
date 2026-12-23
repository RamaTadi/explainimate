**Relational algebra** is the maths underneath SQL: a handful of operators, each of which takes one or two tables (called **relations**) and returns a new table. Because the output is always a table, operators can be chained like `f(g(x))`.

Why care: "What are the basic relational algebra operators?" is a standard DBMS question, and it explains how a database turns your SQL into steps it can rearrange.

Two small tables:

```
Student                  Dept
id  name  dept           dept  building
1   Asha  CS             CS    A
2   Ravi  Math           Math  B
3   Mei   CS             EE    C
4   Omar  EE
```

**Select, σ (sigma): keep rows.** `σ dept='CS'(Student)` keeps the rows whose condition is true: Asha and Mei. Careful: this is SQL's `WHERE`, not SQL's `SELECT`.

**Project, π (pi): keep columns.** `π name(σ dept='CS'(Student))` keeps only the `name` column: Asha, Mei. This is the column list after SQL's `SELECT`. A relation is a **set** of rows, so projection removes duplicates: `π dept(Student)` gives three rows (CS, Math, EE), not four. SQL keeps duplicates unless you write `DISTINCT`.

**Join, ⋈ (bowtie): combine tables.** `Student ⋈ Dept` pairs every student with the Dept row that has the same `dept` value, giving rows like (Asha, CS, A). Rows with no match are dropped. A join is a **Cartesian product** (every row of one table paired with every row of the other) followed by a select that keeps the matching pairs.

**The rest of the basic set:** union (∪, rows in either table), difference (−, rows in the first but not the second), Cartesian product (×) and rename (ρ, give a table or column a new name).

**Putting it together.** The SQL

```
SELECT name, building FROM Student JOIN Dept USING (dept) WHERE dept = 'CS';
```

is the expression `π name, building(σ dept='CS'(Student ⋈ Dept))`, a small tree of operators.

**Why it matters.** Different expressions can give the same answer. Filtering students to CS *before* the join, `π name, building(σ dept='CS'(Student) ⋈ Dept)`, joins fewer rows for the same result. The database's **optimiser** (the part that chooses how to run a query) does exactly such rewrites.

> Relational algebra is a set of operators on tables that return tables: select (σ) filters rows, project (π) picks columns, join (⋈) combines matching rows, plus union, difference, product and rename. SQL compiles to these expressions, and the optimiser rewrites them, for example pushing a select below a join.
