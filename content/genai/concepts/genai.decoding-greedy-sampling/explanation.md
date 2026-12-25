At every step a large language model (LLM) gives a **probability** to every possible next token. Something still has to choose **one** token from that list. That choice rule is called **decoding**.

Why care: "Greedy vs sampling?" is a common fresher question, and the choice explains why the same prompt can give the same or different answers.

**The smallest example.** After "I'd like a cup of", suppose the model says (illustrative numbers):

```python
import random
probs = {"tea": 0.5, "coffee": 0.3, "juice": 0.15, "soup": 0.05}

greedy = max(probs, key=probs.get)        # the most likely token
random.seed(7)                            # fixed only so this demo repeats
sampled = [random.choices(list(probs), weights=list(probs.values()))[0]
           for _ in range(6)]
print(greedy, sampled)
# tea ['tea', 'tea', 'coffee', 'tea', 'coffee', 'tea']
```

**Greedy decoding** always takes the tallest bar. Run it a thousand times and you get "tea" a thousand times. It is **deterministic** (same input, same output), which is good when there is one right answer, such as pulling a date out of an email. But long greedy text tends to be bland and can get stuck repeating a phrase, because the safest word keeps winning.

**Sampling** rolls weighted dice. Lay the probabilities end to end on a line from 0 to 1, pick a random point, and take the token it lands on. "tea" covers half the line, so it wins about half the time; "coffee" wins about 30%. Replies vary run to run and read more like a person wrote them, which is why chat and writing apps sample. The risk is that sometimes an unlikely, wrong token gets picked; settings such as temperature and top-p (their own lessons) control how adventurous sampling is.

**Beam search** is a third option. Instead of committing to one token at a time, it keeps the few best **partial sentences** and extends each. It suits tasks with one best output, such as translation, but chat models rarely use it: it costs more and its text is often generic. It has its own lesson.

**Rules of thumb.**
- One correct answer wanted: greedy (or very low temperature).
- Natural, varied text wanted: sampling.

> Decoding picks the next token from the probabilities. Greedy always takes the most likely token: repeatable but bland. Sampling draws in proportion to probability: varied and natural, occasionally wrong. Beam search keeps several best partial sentences.
