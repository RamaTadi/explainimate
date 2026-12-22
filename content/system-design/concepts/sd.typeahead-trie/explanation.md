**Autocomplete** (also called typeahead) shows the most popular ways to finish what the user is typing, updated on every keystroke. The data structure behind it is a **trie**, a prefix tree.

**Why care:** "How would you build autocomplete?" is a classic design question. It tests whether you can make a lookup fast enough to run on every keystroke for millions of users.

**What a trie is.** A tree where each edge is one letter. The path from the root spells a prefix, the first letters of a word. A node where a past search ends stores how often it was searched. Illustrative counts:

```text
cat 80   dog 60   car 50   cart 30   care 20

root ─ c ─ a ─ t (cat 80)
           └ r (car 50) ─ t (cart 30)
                        └ e (care 20)
     ─ d ─ o ─ g (dog 60)
```

**How a lookup works.** The user types `c`, then `a`. You walk down one node per letter: root, `c`, `ca`. That takes two steps whether the trie holds five queries or five billion. Every query below the `ca` node starts with "ca", so the suggestions come from that subtree: the top 3 are **cat, car, cart**.

**Make it fast enough.** For a short prefix like "c", the subtree can be enormous, and scanning it on every keystroke is too slow. So each node stores its own **top-k list**, the k most popular completions, computed in advance. A lookup becomes: walk the prefix, return the list stored there.

**At scale.**
- Build the trie offline from search logs with a periodic job, say every hour, so serving never waits for counting.
- Load it into memory on many servers. If it is too big for one machine, split it by prefix: a–m on some servers, n–z on others.
- Cache popular prefixes, even in the browser. Let the app wait for a short pause in typing before asking, which is called **debouncing**, so fast typists don't send a request per letter.

**The trade-off.** Suggestions are slightly stale until the next rebuild. For autocomplete that is fine; nobody needs this minute's counts.

> I'd use a trie built offline from query logs, with each node storing its precomputed top-k completions. A lookup walks one node per typed letter and returns that list. Serve it from memory, split by prefix, cache popular prefixes and debounce on the client.
