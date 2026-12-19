**Greedy decoding** picks the single most likely next token at every step. That can be short-sighted: a slightly less likely word now may lead to a much better sentence later. **Beam search** fixes this by keeping several candidate sentences alive at once.

Why care: "What is beam search?" and "Why do chat models rarely use it?" come up in mid and senior interviews.

**How it works.** Choose a **beam width** k, say 2. Then repeat:
1. Extend every partial sentence in the beam with its likely next tokens.
2. Score each extension by the probability of the **whole** sentence so far: multiply the probabilities of its tokens.
3. Keep only the top k. Drop the rest.

When the sentences finish, return the best one.

**The smallest example** (illustrative probabilities, after "The"):

```python
nxt = {"The": {"cat": .5, "dog": .4, "car": .1},
       "The cat": {"is": .4, "sat": .3, "ran": .3},
       "The dog": {"barked": .9, "sat": .1}}
beam = [("The", 1.0)]
for _ in range(2):
    options = [(s + " " + t, p * q) for s, p in beam for t, q in nxt[s].items()]
    beam = sorted(options, key=lambda o: -o[1])[:2]   # keep the best k = 2
print(beam)   # [('The dog barked', 0.36), ('The cat is', 0.2)]  (rounded)
```

Greedy takes "cat" (0.5), then "is" (0.4): 0.5 × 0.4 = **0.20**. Beam search also keeps "dog" (0.4) alive, and "dog" is followed by "barked" (0.9): 0.4 × 0.9 = **0.36**, a more probable sentence that greedy never looked at.

Real systems add up log probabilities instead of multiplying, to avoid tiny numbers, and divide by length so short sentences do not win just for being short.

**Where it fits.** Beam search suits tasks with **one best output**, such as translation or speech-to-text.

**Why chat models rarely use it.**
- **Cost**: it does about k times the work at every step.
- **Blandness**: the most probable text is often generic and repetitive. People write with some surprise; sampling with temperature reads more naturally.
- **No variety**: it returns the same answer every time.

> Beam search keeps the k most probable partial sentences at each step, extends them and keeps the top k again, so it can beat greedy decoding on whole-sentence probability. It suits translation; chat uses sampling because beam search costs k times more and sounds generic.
