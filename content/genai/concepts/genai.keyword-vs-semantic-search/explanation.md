There are two basic ways to search a pile of documents. **Keyword search** matches the exact words of the query. **Semantic search** compares embeddings, so it matches meaning.

Why care: "keyword vs semantic search?" is a standard RAG question, and knowing where each fails explains why real systems often use both.

**Keyword search, the simplest version**: count the query words that appear in each document.

```python
docs = ["Car insurance renewal", "Automobile repair costs", "Vehicle registration steps"]

def keyword_score(query, doc):
    return len(set(query.lower().split()) & set(doc.lower().split()))

for d in docs:
    print(keyword_score("car", d), d)
# 1 Car insurance renewal
# 0 Automobile repair costs
# 0 Vehicle registration steps
```

"Automobile" means car, yet it scores 0. Keyword search only sees spelling.

**BM25** (Best Matching 25) is the standard keyword scoring formula. It refines word counting with three rules:

- **Rare words count more.** Matching "E-4012" says much more than matching "the".
- **Repeats help, with diminishing returns.** A word appearing ten times is not ten times better.
- **Long documents are scaled down**, so they don't win just by containing more words.

It needs no model, runs fast on an ordinary text index, and you can see exactly why a document matched.

**Semantic search** embeds the query and every document, then ranks by vector similarity. "car", "automobile" and "vehicle" land near each other in embedding space, so all three documents are found.

**Each fails where the other is strong.**

- Keyword misses **synonyms and paraphrases**: "car" vs "automobile".
- Semantic can blur **exact rare tokens**: error codes, product ids, names. "Error E-4012" and "Error E-4021" get almost the same embedding, because both mean "an error code". Keyword search matches the exact string.

**Rule of thumb.** Users who type codes, ids or names need keyword matching. Users who describe things in their own words need semantic matching. Most real systems get both, which is called **hybrid search**.

> "Keyword search, usually BM25, scores exact word matches and weights rare words more; semantic search compares embeddings, so it matches meaning. Keyword misses synonyms, semantic blurs exact codes and names, so I often combine them."
