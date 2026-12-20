**In-context learning** (ICL) is a large language model (LLM) picking up a new task from examples in its prompt, without any change to its **weights** (the learned numbers inside the model). The prompt is the "context", hence the name.

Why care: "How can a model learn from examples without updating weights?" is a common question, and the answer explains why few-shot prompting works at all.

**The smallest example.** Made-up labels the model never saw with this meaning in training:

```python
prompt = """apple -> zorp
car -> blick
banana -> zorp
bus ->"""
# typical reply: blick
```

The model works out the rule (fruit is "zorp", vehicle is "blick") from three lines and applies it to "bus".

**Two kinds of learning.**
- **Training** (including fine-tuning): the model sees examples, measures its error and nudges its weights. The change is permanent.
- **In-context learning**: the weights stay exactly the same. Nothing is stored.

**Why it works.** While reading the prompt, every layer of the model processes all the tokens together. Its **attention** step lets each token look back at earlier tokens, so "bus" is compared with "car" and "apple" and the labels next to them. The pattern is held in the **activations**: the temporary numbers the model computes for this one prompt. Training on huge amounts of text taught the model the general skill of spotting and continuing patterns; the prompt supplies the specific pattern.

**The consequence.** Send "bus ->" in a new call without the examples and the model has no idea what "blick" means. The learning lasted for one call only.

**Trade-offs versus fine-tuning.**
- ICL is **instant and flexible**: change the examples and the behaviour changes at once, with no training.
- It is limited by the **context window**, it costs tokens on **every call**, and results depend on which examples you choose and their order.
- Fine-tuning is **permanent** and cheaper per call, but needs data, training and a new model version.

> In-context learning is the model picking up a task from examples in the prompt with no weight updates. Attention compares the new input with the examples, and the pattern lives only in that call's activations. It is instant, but bounded by the context window and paid for in tokens every call.
