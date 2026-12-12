A **trie** (also called a **prefix tree**) stores words letter by letter, one node per letter, so words that start the same way share the same path from the root.

Why care: autocomplete, spell checkers and "find all words with this prefix" are trie problems, and "trie vs hash map for prefix search?" is a common follow-up.

**The node.** Each node holds a dict of **children** (letter → child node) and an **is_end** flag that says "a whole word ends here". The root is empty.

```python
class Node:
    def __init__(self):
        self.children = {}
        self.is_end = False

def insert(root, word):
    node = root
    for ch in word:
        if ch not in node.children:
            node.children[ch] = Node()
        node = node.children[ch]
    node.is_end = True

def find(root, prefix):
    node = root
    for ch in prefix:
        if ch not in node.children:
            return None
        node = node.children[ch]
    return node

root = Node()
for w in ["cat", "car", "cart", "dog"]:
    insert(root, w)
n = find(root, "ca")
print(n is not None, n.is_end)   # True False
```

**Insert** walks down one letter at a time, creating a node only when the letter is missing. After "cat", inserting "car" reuses c → a and adds just r. "cart" reuses c → a → r and adds t; "car" is still a word because its r node keeps `is_end`.

**Search vs prefix.** `find` follows the letters. For **starts_with(p)**, the path existing is enough. For **search(word)**, the last node must also have `is_end` set. So "ca" is a prefix (of cat, car, cart) but not a stored word. To list completions, collect every marked node below the prefix's node.

**Cost.** Each operation takes **O(L)** steps for a word of length L, no matter how many words are stored. A hash set also checks one exact word in O(L), the time to hash it. But to find words starting with "ca" it must look at **every** word. The trie walks two letters and is there.

**The trade-off is memory.** Shared prefixes are stored once, but every node carries its own dict, so a big trie can use more memory than a plain set of strings.

> "A trie stores words one letter per node, with shared prefixes sharing a path and an is_end flag marking whole words. Insert, search and prefix search are O(L) in the word length, so it beats a hash set for prefix queries like autocomplete."
