Send the same prompt to a large language model (LLM) twice and you can get two different replies. This is expected behaviour, not a bug.

Why care: "Why does the same prompt give different answers?" and "Does temperature 0 guarantee identical output?" are common interview questions, and the answer decides how you test LLM features.

**The main cause: sampling.** The model writes one token at a time. With **sampling**, each token is drawn at random in proportion to its probability:

```python
import random
def sample():  # next token after "The sky is" (illustrative probabilities)
    return random.choices(["blue", "clear"], weights=[0.55, 0.45])[0]

print([sample() for _ in range(5)])  # changes every time you run it
random.seed(42)
print([sample() for _ in range(3)])  # ['clear', 'blue', 'blue'] on every run
```

**Why one draw changes everything.** Every new token is predicted from all the tokens before it. So if run 1 draws "blue" and run 2 draws "clear", the two runs now continue from different text, and every later token can differ too.

**Two settings narrow the gap.**
- A fixed **seed** (the starting value of the random number generator) replays the same random draws, so the same choices are made.
- **Temperature 0** removes the randomness: the top token is always taken.

**Why that is still not a guarantee.**
- **Rounding.** Computers round decimal numbers, and adding the same numbers in a different order can round slightly differently. A server processes your request together with other people's requests, and on different hardware, so the order changes. When two tokens are nearly tied, that tiny difference can flip which one is on top.
- **The model changed.** A provider can update the model behind the same name.
- **The input changed.** One extra space or a new date in the prompt is a different input.

**The rule of thumb for testing.** Pin the model version and use temperature 0 (and a seed where offered) for repeatability. Then run each test case several times and check **properties** of the output (it parses, it has the right fields, it contains the right fact) instead of comparing exact strings.

> Outputs vary because tokens are sampled and one different early token changes everything after it. Temperature 0 and a fixed seed make runs far more repeatable but not guaranteed, because rounding on the server can flip near-ties and models get updated.
