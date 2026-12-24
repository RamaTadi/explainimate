**Problem.** Return every value that appears more than once in a list. List each one a single time, however often it repeats.

| input | expected output |
|---|---|
| `[4, 7, 2, 7, 4, 7, 9]` | `[4, 7]` |

```python
def find_duplicates(nums):
    seen = set()
    dups = set()
    for x in nums:
        if x in seen:
            dups.add(x)
        else:
            seen.add(x)
    return sorted(dups)

print(find_duplicates([4, 7, 2, 7, 4, 7, 9]))   # [4, 7]
```

**The idea.** A **set** is a collection that holds each value at most once and can answer "is x in here?" in about the same short time however big it gets. Walk the list once. The first time a value appears, remember it in `seen`. If it is already in `seen`, this is a repeat, so put it in `dups`.

`dups` is a set too: 7 appears three times, so it is added twice, but the set keeps one copy. A set has no order you can rely on, so `sorted` turns the answer into a tidy list.

**Trap: `nums.count(x)` inside a loop.** It works, but `count` rereads the whole list for every item. For n items that is n × n steps, O(n²). The set version makes one pass, O(n), plus sorting the few duplicates.

**Alternative.** `Counter` from the `collections` module counts every value, and you keep those with a count above 1. Choose it when the interviewer also wants to know **how many times** each value appears.

**Listed in public interview-prep sources:** data engineer, data scientist, data analyst roles. Sources: [Internshala](https://internshala.com/blog/?p=25981), [Medium (15 Python questions)](https://medium.com/@gankur277/15-python-coding-interview-questions-for-data-engineers-with-solutions-e33c3026eb83), [Interview Query](https://www.interviewquery.com/blog-data-engineer-python-questions).

> "I walk the list once with a set of values already seen. If a value is already in the set it is a duplicate, so I add it to a second set. That is O(n) time and O(n) space."
