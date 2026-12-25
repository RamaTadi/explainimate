A **shot** is a worked example in the prompt: an input together with its correct output. **Zero-shot** prompting gives the model only the instruction. **Few-shot** prompting adds a handful of examples before the real input.

Why care: "Zero-shot vs few-shot?" is one of the first prompting questions, and few-shot examples are the quickest fix for inconsistent output.

**The smallest example.**

```python
zero_shot = "Classify the sentiment of this review: The battery died in a day."

few_shot = """Review: Love the screen -> positive
Review: Arrived broken -> negative
Review: The battery died in a day ->"""
```

Typical replies (illustrative):
- **zero-shot**: "The sentiment of this review is negative." Another time: "Negative. The customer is unhappy with the battery."
- **few-shot**: "negative", one word, every time.

The zero-shot answer is right in meaning, but its format changes from call to call, so code cannot compare it to a fixed label.

**Why it works.** A large language model (LLM) predicts the next tokens by continuing the text it is given. The two examples set up a pattern: review, arrow, one lowercase word. The most natural continuation of the pattern is one more lowercase word. Examples pin down the **format**, the set of **labels** and the **style** more precisely than any description.

**Choosing examples.**
- Make them look like **real inputs**, and cover **every label**, including tricky cases.
- Keep the format **identical** in every example.
- Watch for copied quirks: if most examples are "positive", the model leans positive. Mix the order.

**The trade-offs.** Every example costs tokens on **every call**, which adds cost and delay. Examples teach format and style, not new facts.

**Rule of thumb.** Start zero-shot. Add two to five examples when the output format is inconsistent or the labels are unusual. Then check the change on a set of test inputs.

> Zero-shot gives only the instruction; few-shot adds a few input-output examples. The model continues the pattern, so examples fix the format, labels and style. They cost tokens on every call, so I start zero-shot and add examples when outputs are inconsistent.
