**Problem.** A door log lists badge, action and time, oldest first. Return the entries that never got a matching exit, and the exits that had no entry before them.

| badge | action | time | result |
|---|---|---|---|
| A | in | 09:00 | matched |
| B | in | 09:05 | **no exit** |
| A | out | 09:30 | matched |
| C | out | 09:40 | **no entry** |
| B | in | 10:00 | matched |
| B | out | 10:30 | matched |
| D | in | 11:00 | **no exit** |

```python
def find_orphans(log):
    inside, no_exit, no_entry = {}, [], []
    for badge, action, t in log:
        old = inside.pop(badge, None)
        if action == "in":
            if old:
                no_exit.append((badge, old))
            inside[badge] = t
        elif not old:
            no_entry.append((badge, t))
    no_exit += inside.items()
    return no_exit, no_entry

log = [("A", "in", "09:00"), ("B", "in", "09:05"),
       ("A", "out", "09:30"), ("C", "out", "09:40"),
       ("B", "in", "10:00"), ("B", "out", "10:30"),
       ("D", "in", "11:00")]
no_exit, no_entry = find_orphans(log)
print(no_exit)    # [('B', '09:05'), ('D', '11:00')]
print(no_entry)   # [('C', '09:40')]
```

**The idea.** The dictionary `inside` maps each badge to its open entry time. `inside.pop(badge, None)` takes that entry out and returns it, or returns `None` if there is none.

- **Exit with an open entry:** a pair. Removing the entry is all we need.
- **Exit without one:** an exit without an entry.
- **Entry while another is still open:** the earlier exit was never logged, so the older entry has no exit.
- **After the loop:** whatever is still in `inside` never left.

**Trap: comparing counts or sets.** Badge B appears in both the entries and the exits, so "badges in, minus badges out" misses its lost exit at 09:05. The order of events matters, not only which badges occur.

One pass, **O(n)** time for n events. Memory grows with the number of badges inside, plus the results.

**Listed in public interview-prep sources:** Walmart; data engineer roles. Sources: [dev.to](https://dev.to/gowthampotureddi/walmart-data-engineering-interview-questions-mem).

> "I keep a dictionary of open entries by badge. An exit removes the entry or is an orphan. A second entry makes the first one an orphan, and whatever is left at the end never exited. One O(n) pass."
