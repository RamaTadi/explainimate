**Fine-tuning** means taking a model that is already trained and training it a little more on a small set of examples from your own task, so its answers specialise.

Why care: "What is fine-tuning?" and "Fine-tuning vs training from scratch?" are among the first GenAI interview questions.

**Where it starts.** Pretraining teaches a large language model (LLM) general language by predicting the next token on a huge amount of text. The result knows grammar, facts and many styles, but it answers like a generic writer.

**The example.** A company wants support replies in its own format: a short apology, the fix as numbered steps, then a help link. It collects 2,000 past tickets with the replies its best agents wrote (illustrative numbers). Each example is a prompt and the response the model should learn to give:

```python
example = {
    "prompt": "My invoice shows the wrong address.",
    "response": "Sorry about that! 1. Open Billing. 2. Edit the address. Help: /billing",
}
```

**How it works.** Fine-tuning runs the same training loop as pretraining. The model predicts the response tokens, the loss measures how far off it was, and gradient descent nudges the weights. Two things differ:
- the weights **start from the pretrained values**, not random numbers;
- the dataset is **small and specific**, and the learning rate is small, so each weight moves only a little.

After a few passes over the data, the same question gets an answer in the company's format.

**Versus training from scratch.** From random weights, 2,000 examples cannot teach a model language at all; it would produce gibberish. Fine-tuning works because the hard part, general language, was already learned. It is transfer learning applied to LLMs.

**What it is good for.** Fine-tuning is best at changing **behaviour**: format, tone, a house style, or a narrow task such as sorting tickets into categories. It is a poor way to add facts that change often; those are better looked up and pasted into the prompt at question time.

> Fine-tuning continues training a pretrained model on a small task-specific dataset, starting from its learned weights with a small learning rate. It adapts behaviour, format and style cheaply, where training from scratch would need vastly more data and compute.
