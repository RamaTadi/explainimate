An **LRU cache** (least recently used cache) stores at most `capacity` keys. When it is full and a new key arrives, it throws out the key that was used longest ago. Both `get` and `put` must run in O(1).

Why care: "design an LRU cache" is one of the most common design questions.

```python
cache = LRUCache(3)
cache.put("a", 1); cache.put("b", 2); cache.put("c", 3)
cache.get("a")        # 1, and "a" becomes the most recently used
cache.put("d", 4)     # full: evicts "b", the least recently used
cache.get("b")        # -1 (not in the cache)
```

**Two structures, two jobs.**
- A **doubly linked list** keeps the keys in order of use. The front holds the most recently used key; the back holds the least recently used one.
- A **hash map** stores `key -> node`, so you can jump straight to any key's node without walking the list.

**How the operations work.**
- `get(key)`: find the node through the map. Unlink it from where it sits and put it at the front. Return its value.
- `put(key, value)`: if the key exists, update it and move it to the front. If the cache is full, remove the node at the back and **delete its key from the map** too. Then add the new node at the front and to the map.

Each step is a map lookup or a few pointer changes: O(1).

**Why neither structure works alone.** A hash map finds a key fast but has no idea which key is oldest; finding it means scanning every key, O(n). A list knows the order but finding a key means walking it, O(n).

**Why doubly linked.** To unlink a node from the middle you must point its previous node past it. With a `prev` pointer you have that node immediately. With only `next` pointers you would walk from the head to find it, O(n).

**Sentinels.** Most solutions add a dummy head and a dummy tail node. The list is never truly empty, so there are no special cases.

Common bugs: not counting `get` as a use, and not deleting the evicted key from the map.

> "A hash map gives O(1) lookup from key to node; a doubly linked list keeps nodes in order of use. get and put move the node to the front; when full I evict the node before the tail and delete its key from the map. Both are O(1)."
