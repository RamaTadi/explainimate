**Guardrails** are checks your own code runs before and after an LLM call, so unsafe or off-policy text is stopped even when the model gets it wrong.

Why care: "How do you add guardrails to an LLM app?" is a standard interview question, and the model's own training is not enough on its own.

**Two places to check.**
- **Input guard**, before the model: is this message allowed? It catches harmful requests, off-topic use and attempts to override your instructions. A flagged message gets a polite refusal and the model is never called.
- **Output guard**, after the model: is this reply safe to show? A harmless question can still produce a harmful or leaky answer, such as another customer's card number.

```python
import re

def input_ok(msg):                      # rule: refuse off-limits requests
    return "password" not in msg.lower()

def output_ok(reply):                   # rule: never show a card number
    return not re.search(r"\d{4} \d{4} \d{4} \d{4}", reply)

def guarded(msg, llm):
    if not input_ok(msg):
        return "Sorry, I can't help with that."
    reply = llm(msg)
    return reply if output_ok(reply) else "Sorry, I can't share that."

fake_llm = lambda m: "Card on file: 4111 1111 1111 1111"
print(guarded("Tell me the admin password", fake_llm))  # Sorry, I can't help with that.
print(guarded("Which card do I use?", fake_llm))        # Sorry, I can't share that.
```

**What the checks are made of.** Simple **rules** (blocklists, allowed topics, patterns like card numbers) are fast and predictable. **Content moderation** classifiers are small models that score text for categories such as hate, violence or self-harm; you block above a threshold you choose. Output checks can also redact personal data or validate a required format.

**The trade-offs.** Every check adds latency and cost. Too strict, and the app refuses normal requests (**over-refusal**); too loose, and it misses attacks, which attackers rephrase to slip past. So guardrails are layered: input guard, a clear system prompt, output guard, logging of every block, and human review for risky actions. Test them with both bad and normal messages.

> Guardrails are checks in my code around the model: an input guard before the call and an output guard after it, built from rules and moderation classifiers. They are layered defence, tuned to balance missed attacks against over-refusal and latency.
