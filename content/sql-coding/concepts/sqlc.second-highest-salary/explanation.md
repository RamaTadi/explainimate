**Problem.** Return the second-highest *distinct* salary (distinct means repeated values count once). If there is none, return `NULL`, SQL's marker for "no value".

| id | name | salary |
|---|---|---|
| 1 | Ana | 5000 |
| 2 | Ben | 9000 |
| 3 | Cara | 7000 |
| 4 | Dev | 9000 |
| 5 | Eli | 4000 |

Expected output: `7000`. Ben and Dev share the top salary, so 9000 is one value, not first *and* second place.

**Solution**

```sql
SELECT (
  SELECT DISTINCT salary
  FROM employees
  ORDER BY salary DESC
  LIMIT 1 OFFSET 1
) AS second_highest;
```

**The idea**

1. `DISTINCT` removes the repeated 9000.
2. `ORDER BY salary DESC` puts the biggest salary first.
3. `OFFSET 1` skips one row (the highest) and `LIMIT 1` takes the next one.
4. The outer `SELECT ( ... )` turns the inner query into a single value. When the inner query finds no row, that value is `NULL`.

**Traps**

- Without `DISTINCT`, skipping one row lands on the other 9000, so the answer is wrong.
- Without the outer `SELECT`, a table where everyone earns the same gives *no row at all* instead of `NULL`.

**Another way.** Take the biggest salary that is below the biggest salary. `MAX` over no rows is `NULL`, so this also handles the missing case:

```sql
SELECT MAX(salary) AS second_highest
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);
```

**Listed in public interview-prep sources:** Accenture, Cognizant, EY, Flipkart, Mu Sigma, TCS (roles: data engineer, data scientist, data analyst). Sources: [AccioJob](https://acciojob.com/interview-kit/flipkart-data-analyst-business-analyst), [Analytics India Magazine](https://analyticsindiamag.com/ai-features/top-10-sql-interview-questions-analytics-aspirants), [Newtum](https://blog.newtum.com/sql-interview-questions-blog), [DataLemur](https://datalemur.com/blog/ernst-young-sql-interview-questions), [DataLemur 2](https://datalemur.com/blog/mu-sigma-sql-interview-questions), [dev.to](https://dev.to/gowthampotureddi/sql-interview-questions-for-data-engineering-1d1i), [Internshala](https://internshala.com/blog/sql-coding-interview-questions/), [PracHub](https://prachub.com/interview-experiences/cognizant-data-analyst-interview-on-sql-ranking-and-past-projects-18907), [Aced](https://www.aced.io/blog/top-sql-data-engineering-interview-questions), [DataCamp](https://www.datacamp.com/blog/top-sql-interview-questions-and-answers-for-beginners-and-intermediate-practitioners), [Glassdoor](https://www.glassdoor.com/Interview/Tata-Consultancy-Services-Interview-E13461-RVW98955881.htm), [Hirist](https://www.hirist.com/blog/top-50-sql-interview-questions-and-answers/), [Interview Query](https://www.interviewquery.com/interview-guides/accenture), [Interview Query 2](https://www.interviewquery.com/interview-guides/cognizant-technology-solutions-data-analyst), [Taro](https://www.jointaro.com/interviews/companies/accenture/experiences/sql-developer-bengaluru-karnataka-june-4-2025-no-offer-positive-50377242/).

> I remove duplicate salaries, sort them from high to low, skip one and take one, and I wrap it in an outer SELECT so a missing second salary comes back as NULL.
