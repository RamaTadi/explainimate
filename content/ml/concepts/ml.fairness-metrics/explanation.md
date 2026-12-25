**Fairness metrics** turn "is this model fair?" into numbers you can check. You build a confusion matrix for each group separately and compare one rate between them. The catch: different rates capture different ideas of fairness, and they can contradict each other.

Why care: interviewers ask how you would measure fairness, and the strong answer names a metric, says why, and knows the trade-off.

**The example.** A loan model, two groups of 100 applicants (illustrative numbers). "Qualified" means the person would repay.

| group | qualified | approved & qualified | approved & not qualified | total approved |
|---|---|---|---|---|
| A | 50 | 40 | 10 of 50 | 50 |
| B | 30 | 24 | 14 of 70 | 38 |

**Three metrics.**
- **Demographic parity**: each group gets approved at the same rate. A: 50%, B: 38%. **Fails.**
- **Equal opportunity**: qualified people are approved at the same rate. This is the true positive rate (TPR): A 40/50 = 80%, B 24/30 = 80%. **Holds.**
- **Equalized odds**: equal TPR **and** equal false positive rate (FPR), the share of unqualified people wrongly approved. FPR: A 10/50 = 20%, B 14/70 = 20%. **Holds.**

Fair by the error rates, unfair by parity.

**Why they conflict.** The groups have different **base rates**: 50% of A is qualified, but 30% of B. Even a perfect model, approving exactly the qualified people, would approve 50% versus 30% and fail parity. To force equal approval rates you must approve extra people in B or reject qualified people in A. Either change makes the TPR or the FPR differ, breaking equalized odds. When base rates differ, you **cannot satisfy both**.

**Choosing.** Pick the metric that matches the harm.
- Missing qualified people is the main harm: equal opportunity.
- Both kinds of mistake matter: equalized odds.
- You believe the labels themselves are biased, for example past decisions were unfair: demographic parity.

An experienced engineer reports per-group confusion matrices, not one number, and agrees the choice with stakeholders: it is a policy decision as much as a technical one.

> "I compute a confusion matrix per group and compare rates: approval rate for demographic parity, TPR for equal opportunity, TPR and FPR for equalized odds. When base rates differ these conflict, so I pick the metric that matches the harm and report all of them per group."
