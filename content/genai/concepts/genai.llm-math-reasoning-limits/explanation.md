An LLM (large language model) writes the answer to a long calculation **one digit-token at a time, as a guess**, so the result can look right and still be wrong.

Why care: "Why do LLMs fail at long arithmetic?" and "How do tools fix it?" are common questions. The answer shows you understand what next-token prediction can and cannot do.

**What happens.** Ask for `4837 × 2569`. The true answer comes from running code:

```python
print(4837 * 2569)   # 12426253
```

A model writing digits as next-token guesses can produce something like this (illustrative):

```text
model:  12,418,753
truth:  12,426,253
```

Same length, same start, same end. The middle is wrong.

**Why the middle drifts.**
- **The first digits are easy.** They follow from a rough size estimate: about 4,800 × 2,600, roughly 12.5 million.
- **The middle digits need the real algorithm.** Each depends on carries that flow right to left through every digit, while the model writes left to right.
- **Fixed work per token.** Each token gets the same fixed amount of computation inside the model, and there is no scratch paper unless the model writes its working out as text. So it picks a **plausible** digit instead of a computed one.

**The same root, other weak spots.**
- **Counting letters**: the model sees **tokens**, chunks of text such as "straw" + "berry", not single letters.
- **Long planning**: it commits to each step as it writes and never goes back to revise unless asked, so an early slip carries through a long plan.

**The fix: give it a tool.** A **tool** is a function the app lets the model call. The model writes a request such as `calculator("4837 * 2569")`. The app runs real code, gets exactly `12426253`, and passes it back. The model then puts that number in its reply. The model decides *what* to compute; code does the computing.

Asking the model to write out its steps helps, since written steps act as scratch paper, but guarantees nothing. For exact results, compute with code and check.

> "An LLM writes each digit as a next-token guess, left to right, with fixed work per token and no scratch paper, so middle digits drift while the answer still looks plausible. The fix is a tool call: the model asks a calculator or code runner, and the app returns the exact result."
