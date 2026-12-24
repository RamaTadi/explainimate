**Problem.** List every pizza with three *different* toppings and its total cost, most expensive first. The order of toppings does not matter: Bacon, Corn, Onion is the same pizza as Corn, Onion, Bacon.

`toppings`:

| name | cost |
|---|---|
| Bacon | 5 |
| Corn | 2 |
| Onion | 1 |
| Tomato | 3 |

Expected output:

| pizza | total |
|---|---|
| Bacon, Corn, Tomato | 10 |
| Bacon, Onion, Tomato | 9 |
| Bacon, Corn, Onion | 8 |
| Corn, Onion, Tomato | 6 |

**Solution**

```sql
SELECT CONCAT_WS(', ', a.name, b.name, c.name) AS pizza,
  a.cost + b.cost + c.cost AS total
FROM toppings AS a
JOIN toppings AS b ON b.name > a.name
JOIN toppings AS c ON c.name > b.name
ORDER BY total DESC, pizza;
```

**The idea.** Joining a table to itself is called a **self-join**. Here the same table is used three times: `a`, `b` and `c` are the first, second and third topping. The condition `>` compares names alphabetically, so each new topping must come later in the alphabet than the one before. That leaves exactly one allowed order for each set of three, so no pizza is repeated.

`CONCAT_WS` joins texts with a separator, here a comma and a space.

**Trap: using "not equal" (`<>`) instead of `>`.** Then the toppings are different, but every order is allowed. Three toppings can be arranged in 6 ways, so each pizza appears 6 times: 24 rows instead of 4.

**Listed in public interview-prep sources:** McKinsey; data engineer, data scientist, data analyst roles. Sources: [stratascratch.com](https://stratascratch.com/blog/data-engineer-sql-interview-questions-from-top-employers), [aced.io](https://www.aced.io/blog/top-sql-data-engineering-interview-questions).

> I self-join the toppings twice with name greater than the previous name, which gives every set of three once, then add the costs.
