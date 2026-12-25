A **functional dependency** (FD) is a rule about your data: knowing the value of some columns fixes the value of another. Written **X → Y** and read "X determines Y", it means **any two rows that agree on X must also agree on Y**.

Why care: "What is a functional dependency?" and "How do you find candidate keys?" are standard DBMS questions.

**A small example.** An `enrollment` table with columns `sid` (student id), `name`, `cid` (course id), `title` and `grade`:

```
sid  name  cid  title      grade
1    Asha  C1   Databases  A
1    Asha  C2   Networks   B
2    Ravi  C1   Databases  A
3    Asha  C2   Networks   C
```

- `sid → name`: one student has one name.
- `cid → title`: a course id fixes its title.
- `{sid, cid} → grade`: one student in one course has one grade.
- `sid → grade` does **not** hold: student 1 has an A and a B.

An FD is a rule about what the data means. Sample rows can **disprove** one, but never prove it.

**Closure.** The **closure** of a set of columns, written X⁺, is every column X determines. To compute it, start with X and repeatedly add the right side of any FD whose whole left side is already in your set, until nothing changes.

- `{sid}⁺`: start {sid}; `sid → name` adds name. No other FD applies (we lack `cid`). Result: {sid, name}. Not every column, so `sid` alone is not a key.
- `{sid, cid}⁺`: start {sid, cid}; add name, then title, then grade. Every column: it is a **super key** (a set whose values identify a row).

**Candidate key.** A candidate key is a *minimal* super key. Check the smaller sets: `{sid}⁺` and `{cid}⁺ = {cid, title}` both fall short, so `{sid, cid}` is a candidate key.

**Why it matters.** `sid → name` holds, but `sid` is not a key, so Asha's name is stored again for every course she takes. Normalization uses such FDs to split tables so each fact is stored once.

> A functional dependency X → Y means rows that agree on X agree on Y. The closure of X is everything X determines, found by applying FDs until nothing new appears; if it covers every column X is a super key, and if no smaller subset does, X is a candidate key.
