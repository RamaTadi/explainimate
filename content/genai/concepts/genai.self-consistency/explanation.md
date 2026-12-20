**Self-consistency** asks the same question several times, lets the model reason a different way each time, and returns the answer that comes up **most often**.

Why care: "How does self-consistency improve answers?" and "What does it cost?" test whether you can trade money for accuracy on purpose.

**The recipe.**
1. Use a chain-of-thought prompt: the model writes its steps, then a final line such as "Answer: 11".
2. Sample it N times (say 5) at a **temperature above 0**, so each run takes a different reasoning path.
3. Pull out each run's final answer.
4. Return the most common one: a **majority vote**.

**Example** (illustrative): "A shop has 15 pens. It sells 4 boxes of 3 pens, then receives 8 more. How many pens?"

```python
from collections import Counter
finals = ["11", "19", "11", "11", "16"]   # final answers of 5 sampled paths
answer, votes = Counter(finals).most_common(1)[0]
print(answer, votes / len(finals))       # 11 0.6
```

One run forgot the boxes hold 3 pens (19); another added instead of multiplying (16). Three runs reached 11 by different routes. The vote returns 11, the correct answer.

**Why it works.** There are many correct ways to reason, and they all land on the **same** answer. Mistakes are random and scatter into **different** wrong answers. So the right answer usually collects the most votes, even when single runs fail.

**What it needs.**
- **Temperature above 0.** At 0, every run follows nearly the same path, so the vote adds nothing.
- **Answers you can compare exactly**: a number, a label, a multiple-choice letter. Free-form text needs another way to compare.

**Bonus signal.** The agreement rate (3 of 5 = 0.6) is a rough confidence score. Low agreement can flag an answer for review.

**Costs and limits.**
- N samples cost about **N times the tokens**. Latency can stay low if they run in parallel.
- If the model makes the **same** mistake every time, the wrong answer wins the vote.

> Self-consistency samples several chain-of-thought answers at temperature above 0 and majority-votes their final answers. Correct paths agree while errors scatter, so accuracy rises, at roughly N times the cost; agreement also gives a confidence signal.
