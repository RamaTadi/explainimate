You know a prompt change is better only by **running both versions on the same test set** and comparing scores. Trying the one example you were fixing proves almost nothing.

Why care: "How do you know a prompt change is better?" is a judgment question. Interviewers want the checks you run, not "it looked better".

**The trap.** A support bot labels "Charged twice for one book" as `other` instead of `refund`. You add a line to the prompt: "Charges and money back count as refund." You retry that message: `refund`. Fixed! Ship it?

**The test set.** A **test set** is a list of realistic inputs, each with its known correct output. Run every prompt version on all of it:

```python
tests = [
    ("My parcel never arrived", "delivery"),
    ("Charged twice for one book", "refund"),
    ("Do you sell gift cards?", "other"),
    # ... more real examples
]

def score(prompt):  # classify() is a stand-in that calls the model
    hits = sum(classify(prompt, msg) == want for msg, want in tests)
    return hits / len(tests)
```

On a six-message set (illustrative), the old prompt scores 4/6 (0.67) and the new one 5/6 (0.83). Better, but not perfect: the new rule turned "Do you sell gift cards?" into `refund`. That is a **regression**: something that used to work and now fails. Retrying a single example would never have shown it.

**The loop.**
1. **Edit** the prompt.
2. **Run** the whole test set.
3. **Compare** scores, version against version.
4. **Read the failures**, especially regressions, and edit again.

**Good habits.**
- **Grow the set.** Every real failure you find becomes a new test case.
- **Control noise.** The same prompt can give different outputs run to run. Use temperature 0, or run each case a few times. A one-example difference on a tiny set may be luck.
- **Keep versions.** Record which prompt got which score, so you can roll back.

> Run the old and new prompt on the same test set of inputs with known answers, compare scores, and read the failures for regressions. One fixed example proves nothing; add every real failure to the set and repeat.
