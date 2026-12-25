**Problem.** Turn one word into another by changing one letter at a time. Every word after the first must be in the list. Return the shortest sequence, or `[]` if there is none.

| start | end | expected |
|---|---|---|
| cold | warm | cold → cord → card → ward → warm |

```python
from collections import deque

def near(a, b):
    return sum(x != y for x, y in zip(a, b)) == 1

def word_ladder(start, end, words):
    parent = {start: None}
    queue = deque([start])
    while queue:
        word = queue.popleft()
        for nxt in words:
            if nxt not in parent and near(word, nxt):
                parent[nxt] = word
                queue.append(nxt)
    if end not in parent:
        return []
    path = [end]
    while path[-1] != start:
        path.append(parent[path[-1]])
    return path[::-1]

words = ["card", "cord", "corn", "ward", "warm", "wood", "word"]
print(word_ladder("cold", "warm", words))
# ['cold', 'cord', 'card', 'ward', 'warm']
```

All words have the same length. `near` says whether two words differ in exactly one letter.

**The idea.** Treat it as a map: each word is a place, and two words are connected if they are one letter apart. Now it is a shortest-path question, and every move costs the same. So use **breadth-first search** (BFS): first reach all words one change away, then all words two changes away, and so on. The first time a word is reached is by the fewest changes.

`parent` remembers which word each one was reached from. To get the ladder, start at the end word, follow `parent` back to the start, and reverse the result.

**Trap: depth-first search.** It follows one chain to its end before trying another, so the first ladder it finds may be longer than needed.

**Cost.** The code compares each reached word with all n words: O(n² × L) for words of L letters. For a big list, do it the other way: change each letter to all 26 letters and look the result up in a **set** of words.

> "Words are nodes, and an edge joins two words that differ in one letter. Breadth-first search gives the fewest changes, and a parent dictionary lets me rebuild the path."
