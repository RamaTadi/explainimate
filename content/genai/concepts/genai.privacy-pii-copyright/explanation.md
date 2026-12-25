Anything you put in a prompt **leaves your system**. With a hosted model, the provider receives it, and depending on its terms it may keep it in logs, let staff review it, or use it for training.

Why care: "What are the risks of sending customer data to an LLM API?" is a common interview question.

**PII** (personally identifiable information) is any data that points to a real person: a name, email, phone number, address, ID or card number. A support ticket is full of it. If PII leaks or is misused, real people are harmed and your company may break privacy law and its promises to customers.

**Where data can leak.**
- To the provider, in the request itself.
- Into your own logs, caches and vector stores, kept forever by accident.
- Back out of the model: put one customer's details in the context and a careless prompt may show them to someone else.

**The main fix: redact before the call.** Replace each piece of PII with a placeholder, send the placeholders, and keep the real values on your own server:

```python
import re

def redact(text):
    found = {}
    def swap(kind):
        def repl(m):
            tag = f"[{kind}_{len(found) + 1}]"
            found[tag] = m.group(0)
            return tag
        return repl
    text = re.sub(r"[\w.]+@[\w.]+\.\w+", swap("EMAIL"), text)
    text = re.sub(r"\b\d{4}(?: \d{4}){3}\b", swap("CARD"), text)
    return text, found

safe, found = redact("Refund ana.ruiz@mail.com, card 4111 1111 1111 1111")
print(safe)    # Refund [EMAIL_1], card [CARD_2]
```

The model can still summarise or draft a reply, because it rarely needs the real email to do the task. If the reply contains `[EMAIL_1]`, your code swaps the real value back in locally. Patterns like these catch emails and card numbers; names need a dedicated PII-detection model, and even that misses some.

**Other layers.** Send only the fields the task needs (**data minimisation**). Pick a provider whose contract rules out training on your data and limits how long it is kept. Limit who can read your logs. For the most sensitive data, run a model yourself so nothing leaves.

Copyright and licensing, the other half of this topic, have their own concept.

> Everything in a prompt goes to a third party. Minimise what you send, redact PII into placeholders and keep the mapping on your side, choose providers that don't train on or keep your data, and self-host the most sensitive work.
