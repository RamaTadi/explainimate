**Backtracking** builds an answer one choice at a time. At each step it **chooses** an option, **explores** everything that can follow it (a recursive call), then **un-chooses** it so it can try the next option. If a partial answer already breaks a rule, it stops right there and goes back.

Why care: subsets, permutations, combination sum, N-Queens and word search are all backtracking. "What is backtracking, and how is it different from brute force?" is a common opener.

**Example.** Build every 3-letter string from `a` and `b` with no two equal letters next to each other.

```python
results = []

def build(path):
    if len(path) == 3:                 # a full answer
        results.append("".join(path))
        return
    for ch in "ab":
        if path and path[-1] == ch:
            continue                   # breaks the rule: dead end
        path.append(ch)                # choose
        build(path)                    # explore
        path.pop()                     # un-choose

build([])
print(results)   # ['aba', 'bab']
```

**The decision tree.** Picture every call as a node in a recursion tree. The root is the empty path; each edge adds one letter. The search walks this tree depth-first: it goes all the way down one branch before trying the next.

**Choose, explore, un-choose.** `path` is one shared list. Appending a letter moves one level down. When the call returns, `pop()` removes that letter, so `path` is exactly what it was before the choice. Without the pop, letters from old branches would leak into new ones.

**Abandoning early.** From `a`, trying `a` again gives `aa`, which already breaks the rule. Backtracking drops it at once, so `aaa` and `aab` are never built. Brute force would build all 8 strings and then filter out 6.

**Cost.** In the worst case backtracking is still exponential, since the tree itself can be that big. The gain comes from cutting dead branches as early as possible, and the next lessons are about cutting more.

> "Backtracking builds a solution step by step: choose an option, recurse to explore, then undo the choice to try the next. It abandons a partial solution as soon as it breaks a rule, so it skips whole branches that brute force would generate."
