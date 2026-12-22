To know whether retrieval works, you score its ranked results on test questions whose correct chunks are already known. Those known-correct chunks are called **gold** chunks.

Why care: "how do you measure whether retrieval works?" is a standard RAG interview question, and these numbers tell you whether a change to chunking, embeddings or k actually helped.

**The set-up.** Collect real questions and label, for each, the chunk ids that contain the answer. Run retrieval and compare its ranking with the gold set. This tests retrieval alone, separate from the model's answer.

**Three metrics**, using precision and recall from classification:

- **recall@k**: of all gold chunks, the share found in the top k.
- **precision@k**: of the top k results, the share that are gold.
- **MRR** (mean reciprocal rank): for each question take 1 ÷ the rank of the *first* gold chunk, then average over questions.

```python
def recall_at_k(ranked, gold, k):
    return len(set(ranked[:k]) & gold) / len(gold)

def reciprocal_rank(ranked, gold):
    for rank, doc in enumerate(ranked, start=1):
        if doc in gold:
            return 1 / rank
    return 0.0

tests = [  # (retrieved ranking, gold set)
    (["d1", "d3", "d5", "d8", "d7"], {"d3", "d7"}),
    (["d4", "d2", "d9", "d1", "d6"], {"d4"}),
    (["d2", "d5", "d1", "d6", "d9"], {"d6"}),
]
for k in (1, 3, 5):
    scores = [recall_at_k(r, g, k) for r, g in tests]
    print(f"recall@{k}", round(sum(scores) / len(scores), 2))
rrs = [reciprocal_rank(r, g) for r, g in tests]
print("MRR", round(sum(rrs) / len(rrs), 2))
# recall@1 0.33
# recall@3 0.5
# recall@5 1.0
# MRR 0.58
```

For the first question, recall@3 is 1/2 and precision@3 is 1/3. At k = 5 recall reaches 1.0 while precision is 2/5. **Raising k can only raise recall, and usually lowers precision.** MRR is (1/2 + 1 + 1/4) ÷ 3 ≈ 0.58.

**Which matters most for RAG?** **recall@k** at the k you actually put in the prompt. A gold chunk outside the top k never reaches the model, and no prompt can fix that. MRR matters when position matters, for example to judge a reranker. Low precision mostly costs tokens and adds noise.

> "I label real questions with their gold chunks and score retrieval alone: recall@k, the share of gold chunks in the top k, and MRR, the average of one over the rank of the first gold chunk. For RAG, recall@k at my real k matters most."
