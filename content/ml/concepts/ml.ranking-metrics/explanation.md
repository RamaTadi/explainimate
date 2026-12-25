**Ranking metrics** score an *ordered list*, such as search results or recommendations. Plain precision and recall ignore order, but users mostly look at the top, so a relevant result at rank 1 is worth more than one at rank 10.

Why care: "How do you evaluate a search or recommendation system?" is a common mid-level question.

**Example.** For the query "reset my password", a search engine returns five results. Results 2, 3 and 5 are relevant.

```python
import numpy as np
from sklearn.metrics import ndcg_score
rel = [0, 1, 1, 0, 1]                         # relevant? by rank
print(np.mean(rel[:3]))                       # 0.667  precision@3
print(1 / 2)                                  # 0.5    reciprocal rank
print(ndcg_score([rel], [[5, 4, 3, 2, 1]]))   # 0.712  NDCG@5
```

**precision@k**: of the top k results, the share that is relevant. Here 2 of the top 3. It ignores order *within* the top k.

**MRR** (mean reciprocal rank): take 1 ÷ the rank of the **first** relevant result, then average over many queries. First hit at rank 2 gives 1/2. Three queries with first hits at ranks 2, 1 and 3 give (0.5 + 1 + 0.33) ÷ 3 = 0.61. Good when only the first good answer matters.

**NDCG** (normalized discounted cumulative gain) uses the whole order:
1. Each result has a **gain**: 1 if relevant, 0 if not. Gains can be graded, such as 3 for "perfect" and 1 for "somewhat".
2. Each gain is **discounted** by its position: divided by log2(rank + 1). Rank 1 keeps it all, rank 2 keeps 0.63, rank 5 keeps 0.39.
3. The sum is the **DCG**: 0.63 + 0.50 + 0.39 = 1.52.
4. Divide by the DCG of the best possible order, relevant results first: 1 + 0.63 + 0.50 = 2.13. NDCG = 1.52 ÷ 2.13 = **0.71**, always between 0 and 1.

**Choosing.** Use precision@k when the user sees k slots, such as a first page. Use MRR for one right answer, as in question answering. Use NDCG when the whole order matters and relevance has grades. All three are offline metrics from labelled data, so confirm with live behaviour such as clicks in an A/B test.

> precision@k is the relevant share of the top k; MRR averages 1 ÷ rank of the first relevant hit; NDCG sums position-discounted gains and divides by the ideal order's score, so it rewards putting the most relevant results first.
