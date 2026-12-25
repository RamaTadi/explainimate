A **foundation model** is one large model trained once on broad data, then reused as the base for many different tasks.

Why care: interviewers ask "What is a foundation model?" and "Open-weight or API-only, which would you pick?" to see whether you can choose a model for a real project.

**The old way: one model per task.** A spam filter, a translator and a summariser were each trained separately, on their own labelled data.

**The foundation way: one base, many uses.** A single large model is **pretrained**, meaning trained first, on a huge, varied mix of text, code and sometimes images. From that one base you build many apps:

```text
foundation model --prompt--> chat assistant
                 --prompt--> code helper
                 --prompt--> translator
                 --extra training--> support bot in your company's style
```

You adapt it by **prompting** (writing instructions and examples in the input) or by **fine-tuning** (a little extra training on your own examples). This works because broad pretraining already taught general skills such as grammar, facts and coding patterns. The catch: every app inherits the base model's gaps and mistakes.

**Two ways to get one.**
- **Closed, or API-only.** The provider keeps the weights. Your code sends text over the internet to the provider's **API** (an address your program calls) and gets the answer back. Easy to start, no hardware, pay per use. But your data leaves your network and the provider controls the model, including when it changes.
- **Open-weight.** The trained **weights**, the model's learned numbers, are published. You download them and run the model on your own machines. Your data can stay in-house, you control the version, and you can fine-tune freely. But you pay for the hardware and must run, scale and secure it yourself.

"Open-weight" is not always fully open source: the training data and code may stay private, and the licence may limit use.

**Rule of thumb.** Start with an API to learn what works. Consider open-weight when data must stay inside, usage volume is high, or you need deep customisation.

> "A foundation model is one large model pretrained on broad data and adapted to many tasks by prompting or fine-tuning. Closed models are used through a provider's API; open-weight models are downloaded and self-hosted, trading convenience for control and data privacy."
