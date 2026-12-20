A good prompt is not clever wording. It is a set of **clear, labelled parts** that leave the model nothing to guess.

Why care: "What makes a good prompt?" is one of the first prompting questions in any GenAI interview, and the answer is a structure you can name.

**A vague prompt** such as "Look at this: My parcel never arrived." forces the model to guess what you want: sympathy, advice, a summary? It usually returns a long, polite paragraph you cannot use.

**The four parts.**
- **Task**: one clear instruction. "Classify the message as refund, delivery or other."
- **Context**: the data the model needs, clearly marked off from the instructions. Here, the customer message.
- **Format**: what the output must look like. "Reply with one word." This is what makes the answer usable by code.
- **Role** (optional): who the model should act as. "You are a support assistant for an online bookshop."

With all four, the same message gets the answer `delivery`.

**Does "act as an expert" help?** A role changes **tone, vocabulary and focus**. It does not add knowledge. If the model never learned a fact, no persona will supply it. So use roles for style; use context for facts.

**Templates.** Once a prompt works, keep the fixed parts and turn the changing part into a slot. A **template** is that reusable text with named slots:

```python
TEMPLATE = """You are a support assistant for an online bookshop.
Task: classify the message as refund, delivery or other.
Message: {message}
Format: reply with one word."""

prompt = TEMPLATE.format(message="Where is my order?")
print(prompt.splitlines()[2])   # Message: Where is my order?
```

`str.format` fills `{message}` with each new input. Every request now uses the same tested structure, the prompt lives in one place instead of scattered strings, and an improvement to the template improves every call at once.

> A good prompt states the task plainly, gives the needed context separately, and fixes the output format; a role sets tone, not knowledge. Teams store the working prompt as a template with slots so every request is consistent and testable.
