To know who spends what on AWS, you combine three tools: **tags** say who owns each resource, **Cost Explorer** shows spend grouped by those tags, and **AWS Budgets** warn a team before it overspends.

Why care: "How do you track spend per team?" follows almost every cost question in interviews. Cutting costs starts with knowing whose costs they are.

**Tags.** A tag is a `key=value` label on a resource, such as `team=payments`. Two details matter:

- You must **activate** the tag key as a **cost allocation tag** in the billing settings. Only then does billing record costs by that tag.
- Untagged resources become spend nobody owns. Teams require tags when resources are created, for example by defining every resource in code with its tags.

**Cost Explorer** is the AWS tool that charts your bill. Grouped by the `team` tag, a growing bill gets an owner (illustrative numbers):

```
           search   payments   untagged   total
January    $1,200    $1,000      $300    $2,500
March      $1,300    $2,400      $500    $4,200
```

The growth came from payments, not search. Now you know which team should apply the cost levers.

**AWS Budgets** look forward instead of back. A budget sets a monthly limit, say $3,000 for payments, and sends alerts when spend crosses thresholds. It can alert on **actual** spend so far and on **forecast** spend, the amount you will reach at the current rate. Twelve days in, at $120 a day, the forecast is $3,600, so the team hears about it mid-month while there is still time to act.

A budget is an alarm, not a brake. By default it only notifies; you can add automatic actions, but someone still has to fix the cause.

> I tag every resource with its team and activate the tag for cost allocation, use Cost Explorer to see spend per team over time, and give each team a Budget that alerts on actual and forecast spend.
