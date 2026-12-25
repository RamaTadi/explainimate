**Metadata filtering** restricts a vector search to chunks whose stored fields match a condition, such as "country is India and year is 2025". **Metadata** means facts *about* a chunk, kept next to its vector: country, date, source, document type, owner.

Why care: "how do you restrict retrieval by user, date or source?" is a standard RAG question, and getting it wrong leaks old or wrong documents into answers.

**The problem.** An employee in India asks "What is the travel allowance?" The handbook has the US policy, the Indian policy, and last year's Indian policy. All three mean almost the same thing, so their similarity scores are nearly equal. Plain top-k can return the US figure, and the model will quote it confidently. **Similarity measures meaning, not which country or year a text belongs to.**

**The fix.** Store the fields when you index, then filter at query time:

```python
chunks = [
    {"text": "Allowance: $75 per day", "country": "US", "year": 2025},
    {"text": "Allowance: INR 4,000 per day", "country": "IN", "year": 2025},
    {"text": "Allowance: INR 3,000 per day", "country": "IN", "year": 2022},
]

allowed = [c for c in chunks
           if c["country"] == "IN" and c["year"] == 2025]
print([c["text"] for c in allowed])
# ['Allowance: INR 4,000 per day']
```

Then run the similarity search only over `allowed`. Vector databases do both in one call, usually as a `where`-style condition passed with the query.

**Before or after the search?**

- **Filter during the search** (pre-filtering): the top-k is chosen only from matching chunks, so you get k valid results.
- **Filter after** (post-filtering): take the top-3 by similarity, then drop non-matching ones. If the top-3 were US 2025, India 2025 and India 2022, only **one** survives. With a strict filter, none may survive, even though matching chunks exist lower down.

So prefer filtering inside the search.

**Common filters**: the user's country or team, a date range for "latest" questions, one product's documents, a language, and permissions: only chunks this user is allowed to read.

> "Each chunk is stored with metadata such as country, date, source or owner, and the query passes a filter so similarity search runs only over matching chunks. Filter during the search, not after, or top-k can come back short or empty."
