A **prompt** is everything a large language model (LLM) receives as input: the system message, the user message and any data you paste in. The model only predicts how that text continues, so the prompt is the main lever you have over the answer.

Why care: "What is prompt engineering?" is a first-round question, and every LLM feature you build starts with a prompt.

**The smallest example.** A vague prompt and a better one for the same review:

```python
review = "Battery died after 2 days. Great screen though."

vague = f"What about this? {review}"

better = "\n".join([
    "You help a phone-support team.",                                   # context
    "Find the customer's main complaint and the team that should fix it.",  # instruction
    f"Review: {review}",                                                # the data
    'Reply only as JSON: {"issue": "...", "team": "hardware|software|billing"}',  # format
])
```

The vague prompt gets a friendly, rambling paragraph about phones. The better one gets something like `{"issue": "battery dies in 2 days", "team": "hardware"}`, which an app can use.

**Why it works.** The model cannot read your mind. It sees only the prompt plus what it learned in training. Each part removes a guess:
- **Instruction**: the exact task, as a clear request.
- **Context**: what the model cannot know, such as who it is helping and which teams exist.
- **Data**: the input itself, clearly separated from the instructions.
- **Format**: the shape of the answer, so code or a reader can use it.

**Prompt engineering** is designing this input and then checking it. Write the prompt, run it on a set of real example inputs, compare the outputs with what you expected, change one thing, and run it again.

**What it is not.** It is not magic words. A prompt cannot add knowledge the model never learned, and a prompt that sounds clever but was never tested is a guess.

> A prompt is all the text the model receives; it only continues that text. Prompt engineering means giving a clear instruction, the needed context and an output format, then testing the prompt on real examples and revising it until the outputs are reliable.
