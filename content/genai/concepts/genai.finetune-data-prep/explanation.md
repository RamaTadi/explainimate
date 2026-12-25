Fine-tuning data is a set of **instruction-response pairs**: an input the model will see and the exact answer you want it to give. Preparing it means turning messy raw material into a small, clean, consistent set.

Why care: "What kind of data, and how much, do you need to fine-tune?" is a standard question. The model copies its examples, so the data decides the result.

**The target shape.** Every example has the same structure, usually as chat messages:

```python
example = {
    "messages": [
        {"role": "user", "content": "My invoice shows the wrong address."},
        {"role": "assistant", "content": "Sorry about that! 1. Open Billing. 2. Edit the address."},
    ]
}
```

Use the same chat format later when you call the model, or it will see inputs that look unlike its training data.

**Cleaning raw data.** Real sources such as support logs are messy. Typical steps:
- **remove duplicates**, so one common case does not dominate;
- **remove personal data**, such as names and phone numbers, which the model could repeat later;
- **drop wrong or sloppy answers**, like "idk, try restarting";
- **rewrite the rest into one style**, the one you want the model to produce.

**Quality beats quantity.** Fine-tuning teaches the model to imitate its examples, all of them. Ten thousand raw logs teach it the agents' mistakes, rambling and leaked details. A thousand clean examples teach one good behaviour. One bad pattern repeated a few hundred times is learned just as faithfully as a good one.

**How much.** For a format, style or narrow task, a few hundred to a few thousand good examples is often enough (a rule of thumb, not a law). **Variety** matters more than raw count: cover the kinds of inputs real users send, including awkward ones.

**Keep a test set.** Set aside some examples, say 10%, that are never trained on. Comparing the base and the fine-tuned model on them tells you whether fine-tuning helped.

> Fine-tuning data should be instruction-response pairs in one consistent format that show exactly the answers you want. Clean it (dedupe, strip personal data, drop bad answers), prefer a few thousand good, varied examples over many messy ones, and hold out a test set.
