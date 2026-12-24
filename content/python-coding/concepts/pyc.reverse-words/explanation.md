**Problem.** Return the sentence with its words in reverse order. Each word itself stays the same.

| input | expected output |
|---|---|
| `"load data then test it"` | `"it test then data load"` |

```python
def reverse_words(sentence):
    words = sentence.split()
    flipped = words[::-1]
    return " ".join(flipped)

print(reverse_words("load data then test it"))
# it test then data load
```

**The idea.** Work with words instead of letters, in three moves:

1. `split()` cuts the sentence at its spaces and gives a **list** of words.
2. `words[::-1]` is a **slice** (a copy of part of a list) with step -1, so it reads the list from the last item to the first.
3. `" ".join(...)` glues the words into one string with a single space between them.

**Trap: slicing the sentence itself.** `sentence[::-1]` reverses every letter and gives `"ti tset neht atad daol"`. Split first, so that whole words move.

**Good to mention.** `split()` with nothing in the brackets treats several spaces in a row as one and ignores spaces at both ends, so the result has clean single spacing. If the original spacing must be kept, ask the interviewer, because this version does not keep it.

**Cost.** For a sentence of n letters, each step copies the text once: O(n) time and O(n) space. Python strings cannot be changed in place, so a new string is needed anyway.

**Listed in public interview-prep sources:** Cognizant; data engineer, data analyst roles. Sources: [ambitionbox.com](https://www.ambitionbox.com/interviews/tcs-interview-questions/python-developer), [internshala.com](https://internshala.com/blog/?p=25981).

> "I split the sentence into a list of words, reverse the list with a slice, and join it with single spaces. It is O(n) time and space, and split without arguments also cleans up extra spaces."
