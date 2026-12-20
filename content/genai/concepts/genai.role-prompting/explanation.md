A **role prompt** (or persona prompt) tells a large language model (LLM) who to act as, for example "You are a strict tax auditor." It usually goes in the system message.

Why care: "Does 'act as an expert' help?" is a common interview question, and the honest answer is "it changes the style, not the knowledge".

**The smallest example.** The same question, with and without a role:

```python
question = "Can I claim my home office as a business expense?"

plain = [{"role": "user", "content": question}]
auditor = [
    {"role": "system", "content": "You are a strict tax auditor."},
    {"role": "user", "content": question},
]
```

Typical replies (illustrative):
- **plain**: "Often yes! Many people who work from home can claim part of their bills."
- **auditor**: "Only if the room is used regularly and only for work. Keep records: bills and proof of business use."

**Why it works.** The model learned from text written by many kinds of people. A role steers it toward how that kind of person writes. Three things shift:
- **Tone**: friendly becomes strict and formal.
- **Focus**: general tips become evidence, records and risks.
- **Vocabulary**: the words that kind of writer uses.

**What it does not change: knowledge.** The model's weights (its learned numbers) and its training data are exactly the same. If the model never learned this year's tax rules, calling it an auditor will not teach them. It can still be confidently wrong, just in a more official voice.

**Rule of thumb.**
- A vague "act as a world-class expert" usually changes accuracy little. A **specific instruction** ("check whether the room is used only for work and list the records needed") and the **facts in the prompt** do far more.
- Use a persona for voice and audience: explain to a new customer, keep a consistent product voice, or play a part such as a mock interviewer.
- As with any prompt change, test both versions on the same examples before trusting either.

> A role prompt shifts tone, focus and vocabulary toward how that kind of person writes, but adds no new knowledge, because the weights are unchanged. I use it for voice and audience, and put facts and specific instructions in the prompt.
