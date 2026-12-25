**Problem.** Read a text file and return its 5 most frequent words with their counts. `The` and `the` are the same word, and punctuation is not part of a word.

`notes.txt`:

```text
The cat saw the dog.
The dog ran!
A cat ran, the dog saw.
```

| word | count |
|---|---|
| the | 4 |
| dog | 3 |
| cat | 2 |
| saw | 2 |
| ran | 2 |

```python
from collections import Counter

def top_words(path, k=5):
    counts = Counter()
    with open(path) as f:
        for line in f:
            for w in line.lower().split():
                counts[w.strip(".,!?")] += 1
    return counts.most_common(k)

print(top_words("notes.txt"))
# [('the', 4), ('dog', 3), ('cat', 2), ('saw', 2), ('ran', 2)]
```

**The idea.** Clean, count, rank.

1. **Clean.** `lower()` turns `The` into `the`. `split()` cuts the line at the spaces. `strip(".,!?")` removes those characters from both ends of a word, so `dog.` becomes `dog`.
2. **Count.** A `Counter` is a dictionary made for counting. A new word starts at 0, so `+= 1` always works.
3. **Rank.** `most_common(5)` returns the five largest counts, largest first.

`for line in f` reads one line at a time. The whole file is never in memory, only the current line and one count per different word. That is why this also works for a very large file.

**Trap: skipping the cleaning.** With only `line.split()`, `The` and `the` get separate counts, and so do `dog` and `dog.`. In this file `the` drops from 4 to 2. Nothing crashes; the numbers are simply wrong.

**Alternative.** `re.findall(r"[a-z]+", line.lower())` uses a **regular expression**, a pattern for text, to pull out runs of letters. It handles every kind of punctuation, but it also cuts `don't` into `don` and `t`. Ask what counts as a word.

**Cost.** Counting n words takes O(n) time.

> "I read the file line by line, lower-case it, split it, strip punctuation and count with a Counter, then call most_common(5). Memory depends on the number of different words, not on the file size."
