**Constrained decoding** makes a large language model (LLM) produce text that always fits a format, such as JSON matching a schema. It does not ask the model nicely; it removes every token that would break the format before the token is picked.

Why care: "How can you guarantee valid JSON?" is the follow-up to every structured-output answer, and this is the mechanism behind guaranteed formats.

**The moving parts.**
- At each step the model produces **logits**, one raw score per token, and **softmax** turns them into probabilities.
- A **grammar** describes the allowed text, for example `{"ok": true}` or `{"ok": false}`. It is tracked as a **state machine**: a small program that knows where the output is in the format and which tokens may come next.

**The smallest example.** The output so far is `{"ok": `. The grammar says only `true` or `false` may come next. The model happens to prefer `"yes"`:

```python
import math

def softmax(logits):
    e = {t: math.exp(z) for t, z in logits.items()}   # exp(-inf) is 0
    total = sum(e.values())
    return {t: round(v / total, 2) for t, v in e.items()}

logits = {'"yes"': 1.5, "true": 1.2, "Sure": 0.6, "false": 0.3, "}": -0.5}  # illustrative
allowed = {"true", "false"}

masked = {t: (z if t in allowed else -math.inf) for t, z in logits.items()}
print(softmax(masked))
# {'"yes"': 0.0, 'true': 0.71, 'Sure': 0.0, 'false': 0.29, '}': 0.0}
```

**Why it works.** Every disallowed token gets the logit **minus infinity**, so softmax gives it probability **0** and the sampler can never pick it. The allowed tokens share all the probability. After `true` is chosen, the state machine moves on; now only `}` is allowed, so it is forced. Repeat for every token and the finished output always parses.

**What it does not guarantee.**
- **Correct content.** The model can still choose `false` when the answer is `true`.
- **Quality.** Forcing tokens the model did not favour can make answers worse, so keep schemas simple.
- **Availability.** It needs the logits at every step, so it runs inside the serving engine or a provider's structured-output feature, not in your prompt.

> Constrained decoding tracks the format with a grammar state machine. At each step it sets the logits of format-breaking tokens to minus infinity, so they get probability 0 and only valid tokens can be sampled. The format is guaranteed; the content is not.
