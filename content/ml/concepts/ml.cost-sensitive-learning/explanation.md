**Cost-sensitive learning** means making a model's decisions depend on what each kind of mistake actually costs, instead of treating all mistakes as equal.

Why care: in fraud, a missed fraud might cost $500 while a false alarm costs a $10 review. A default 0.5 threshold ignores that difference.

**Start with a cost matrix** (illustrative):

| | is fraud | is normal |
|---|---|---|
| flag for review | $10 | $10 |
| let it pass | **$500** | $0 |

**The threshold falls out of the costs.** Say the model gives a transaction a fraud probability p = 0.05, and the probabilities are **calibrated** (trustworthy: of all cases scored 0.05, about 5% really are fraud).
- Let it pass: expected cost = 0.05 × $500 = $25.
- Flag it: cost = $10.

Flagging is cheaper, even though p is far below 0.5. In general, flag when p × 500 > 10, so the best threshold is **10 ÷ 500 = 0.02**. On 10,000 illustrative validation transactions, using 0.02 instead of 0.5 cuts the expected cost from about $94,000 to about $22,000. You can also compute the total validation cost for each threshold and pick the cheapest.

**Building costs into training.** Instead of (or as well as) moving the threshold, weight each class's loss by its cost: a fraud row counts 50 times as much as a normal row (500 ÷ 10). This helps when probabilities are not calibrated or the rare pattern is barely learned.

**Focal loss.** Normal log loss still gives a small push for every easy example the model already gets right, and with millions of easy normal rows those pushes add up and drown out the rare hard ones. **Focal loss** multiplies each example's loss by (1 − p)^γ, where p is the probability given to the correct class and γ (gamma) is a setting, often 2. A confident correct example (p = 0.9) keeps only 1% of its loss; a badly wrong one (p = 0.1) keeps 81%. Training then focuses on the hard examples. It is common in object detection, where easy background examples vastly outnumber objects.

> "Put the mistakes' real costs into a cost matrix. With calibrated probabilities, flag when p times the miss cost exceeds the review cost, so the threshold is 10/500 = 0.02, not 0.5. Or weight classes by cost in training; focal loss down-weights easy examples."
