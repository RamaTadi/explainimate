**Full-text search** finds documents containing given words by looking them up in an **inverted index**: a map from each word to the documents that contain it.

**Why care:** "why not just use `LIKE '%word%'`?" is a common interview question, and every search box in a design relies on this idea.

**Why `LIKE` falls short.**

```sql
SELECT id FROM products WHERE title LIKE '%car%';
```

The `%` means "anything here", so "car" can appear anywhere in the title. A normal index is sorted by how the text **starts**, so it cannot help, and the database reads **every row**. It is also crude: "Carpet" matches, and results come in no useful order.

**Step 1: tokenize.** Lowercase each document and split it into words, called **tokens**:

```text
1  "Red car for sale"     -> red, car, for, sale
2  "Fast car, low price"  -> fast, car, low, price
3  "Red bike for sale"    -> red, bike, for, sale
```

**Step 2: build the inverted index.** For every word, store the list of documents containing it:

```text
bike -> 3        low   -> 2
car  -> 1, 2     price -> 2
fast -> 2        red   -> 1, 3
for  -> 1, 3     sale  -> 1, 3
```

It is called **inverted** because it maps word → documents, the reverse of document → words. Kept sorted by word, any word is found quickly.

**Step 3: answer a query.** Tokenize the query the same way. "Red car" becomes `red` and `car`. Look up each word and combine the lists:

```text
red -> {1, 3}    car -> {1, 2}    both -> {1}
```

No row is scanned. Search engines also **rank** the results, scoring a document higher when it matches more of the query words, and rarer words.

**The cost is on writes.** Every new or changed document must update the index. The index usually lives in a separate search engine, and changes from the main database are copied into it. Search results can therefore lag slightly behind the database.

> LIKE '%word%' scans every row and can't rank. Full-text search tokenizes documents into an inverted index from each word to its documents; a query looks up its words, combines the lists and ranks the matches.
