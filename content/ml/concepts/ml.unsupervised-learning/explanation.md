**Unsupervised learning** finds structure in data that has **no labels**: no answer key saying what each example is. Instead of learning to predict a known answer, it discovers patterns: which examples are similar, which are odd, and which features move together.

Why care: most real data is unlabelled, because labels cost time and money. Interviewers ask "supervised vs unsupervised?" and "where is unsupervised learning used?"

**Clustering: finding groups.** A shop knows each customer's visits per month and monthly spend, but nobody has sorted customers into types. A clustering algorithm such as **k-means** puts customers who are close together (similar numbers) into the same group:

```python
from sklearn.cluster import KMeans
customers = [[2.2, 2.6], [2.2, 1.1], [2.6, 2.3],   # [visits, spend in $100s]
             [7.0, 2.9], [7.2, 3.4], [7.5, 2.8],
             [4.9, 7.7], [5.1, 8.2], [5.5, 8.5]]
km = KMeans(n_clusters=3, n_init=10, random_state=0).fit(customers)
print(km.labels_)    # three groups of three, e.g. [2 2 2 0 0 0 1 1 1]
```

The algorithm only returns group numbers. **People give them meaning** by looking at each group: occasional visitors, frequent small baskets, big spenders. You also choose how many groups to ask for.

**Other common uses:**

- **Anomaly detection**: a point far from every group is unusual and worth a look, useful for new kinds of fraud that nobody has labelled yet.
- **Dimensionality reduction**: squeeze many features into a few that keep most of the information, to visualise data or speed up other models.

**The hard part is checking it.** With no labels there is no accuracy to compute. You judge the result by whether it is **stable** (similar groups appear on new data or a different random start) and **useful** (the groups lead to a better decision, such as a targeted offer). An algorithm will always return groups, even from data that has none, so treat its output as a suggestion to examine, not a fact.

Unsupervised and supervised learning often work together: clusters or anomaly scores can become features for a supervised model, or point to which examples are worth labelling.

> Unsupervised learning finds structure in unlabelled data: clusters of similar examples, anomalies, or compressed features. With no answer key, people interpret the results and judge them by stability and usefulness rather than accuracy.
