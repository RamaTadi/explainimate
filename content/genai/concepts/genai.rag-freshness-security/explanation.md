A RAG index is a **copy** of your documents. Copies go stale, and copies forget who was allowed to read the original. Production RAG must handle both.

Why care: "how do you keep an index fresh?" and "how do you enforce per-user permissions in retrieval?" are standard senior questions, and both failures reach users directly: wrong answers and leaked data.

**Freshness.** HR changes the leave policy from 18 to 20 days. Until the index is updated, the bot keeps saying 18. A **sync job** fixes this:

1. **Detect changes.** Compare each document's last-modified time, or a **fingerprint**: a short hash of its text that changes whenever the text changes.

```python
import hashlib

def fingerprint(text):
    return hashlib.sha256(text.encode()).hexdigest()[:8]

print(fingerprint("New staff get 18 vacation days."))  # 257754fe
print(fingerprint("New staff get 20 vacation days."))  # a48603ba
```

2. **Delete, then add.** Every chunk stores its `doc_id`. For a changed document, delete *all* its old chunks, then chunk, embed and insert the new version. If you only add, both "18" and "20" are retrieved, and the model sees a contradiction.
3. **Handle deletions.** A document removed at the source must leave the index too.

Re-index only what changed, on a schedule or whenever a change event arrives.

**Access control.** Some documents, such as salary bands, only HR may read.

- Copy each document's permissions onto its chunks as metadata, for example `allowed: ["hr"]`.
- At query time, look up the user's groups and **filter inside the search**, so restricted chunks are never ranked and never reach the prompt.
- **Never** retrieve everything and tell the model "don't reveal HR data". Once text is in the prompt, a mistake, a summary or a trick question can leak it.
- Permissions change too. Sync them like content, and use the user's *current* groups on every query.

Test it: log in as an intern and ask about salaries. The answer must be "I don't know".

> "I sync the index from the sources: detect changed documents by timestamp or fingerprint, delete their old chunks by doc_id, re-embed the new version and remove deleted ones. For security, chunks carry the source's permissions and I filter by the user's groups inside the search, never in the prompt."
