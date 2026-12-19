**Full fine-tuning** updates every weight in the model. **Parameter-efficient fine-tuning (PEFT)** freezes almost all of them and trains only a few small added parts, often under 1% of the total.

Why care: "Why not just update all the weights?" is a standard follow-up to "What is fine-tuning?", and the answer is memory and storage.

**What training has to hold.** To hold a model for answering questions, you store its weights. To train a weight, you also store:
- its **gradient**: the direction and size of the nudge it should get;
- the **optimizer state**: the common Adam optimizer keeps two running averages per weight to choose good step sizes.

So every trainable weight costs several times its own memory. A **frozen** weight is only read, never updated, so it needs no gradient and no optimizer state.

**Rough numbers** for a model with 7 billion weights (order of magnitude, before the extra memory for activations, the values computed inside the network during a pass):
- holding it in 16-bit numbers: about 14 GB;
- full fine-tuning with Adam: over 100 GB, which means several large GPUs;
- PEFT: a little over the 14 GB, often one GPU.

```python
total = 7_000_000_000
trainable = 35_000_000        # small added parts (illustrative)
print(f"{trainable / total:.1%}")   # 0.5%
```

**Storage per task.** Full fine-tuning produces a whole new copy of the model for every task. PEFT saves only the small trained parts, tens of megabytes, so one shared base model can serve many tasks by swapping them in.

**The trade-off.** For adapting format, style or a narrow task, PEFT usually gets close to full fine-tuning quality. Full fine-tuning can still win when the new task is far from anything the model knows and there is plenty of data. Because the base stays untouched, PEFT also tends to damage old skills less. LoRA, taught next, is the most common PEFT method.

> Full fine-tuning updates every weight, so it needs a gradient and optimizer state per weight and a full model copy per task. PEFT freezes the base and trains small added parts, cutting training memory to about the model itself and storage to a small file per task, usually with similar quality.
