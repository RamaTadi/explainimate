A model is **biased**, or unfair, when its mistakes fall more heavily on one group of people than another. It can happen even when nobody intended it and the overall score looks good.

Why care: ML now decides loans, job screens and fraud alerts, and an unfair model harms people. Interviewers ask how a model can be biased and where the bias comes from.

**The example.** A bank model approves or rejects loans. Look only at **qualified** applicants, people who would repay. A **false rejection** is saying no to one of them. Per 100 applicants per group, 50 of them qualified (illustrative numbers):

| group | accuracy | false rejections | false approvals |
|---|---|---|---|
| A | 85% | 5 of 50 (10%) | 10 of 50 (20%) |
| B | 85% | 15 of 50 (30%) | 0 of 50 (0%) |

Both groups get 85% accuracy. Yet a qualified person in group B is three times as likely to be turned down. One overall number hid it.

**Where bias comes from.**
- **Skewed data**: too few examples of a group, so the model learns it poorly. This is sampling bias.
- **Biased labels**: the "right answers" are past human decisions. If people were treated unfairly before, the model learns to copy it.
- **Proxy features**: inputs that stand in for the group, such as postcode or school.

That last point is why deleting the group column does not fix bias. The model can rebuild the same information from proxies.

**How to detect it.** Slice the evaluation by group. Compare each kind of error separately, false rejections and false approvals, not just accuracy. You may need the group column for this check even if the model never sees it.

**What to do about it.**
- Fix the data: collect more from under-represented groups, audit the labels.
- Review features that act as proxies.
- Agree with the business and legal owners which gap is acceptable. Different fairness goals can conflict, so it is a choice, not a formula.
- Adjust, then re-check per group after every change and in production.

> "A model is biased when its errors fall unevenly across groups, even with equal overall accuracy. Bias comes from skewed data, biased historical labels and proxy features, so dropping the sensitive column isn't enough. I detect it by comparing error rates per group."
