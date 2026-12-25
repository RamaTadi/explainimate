**Catastrophic forgetting** is when training a model on a new task sharply damages skills it already had. "Catastrophic" means the drop is large and fast, not a slow fade.

Why care: "What is catastrophic forgetting and how do you avoid it?" is the standard follow-up whenever you suggest fine-tuning.

**The example.** A model translates, does maths and chats well. You fine-tune it only on legal contracts. Afterwards it drafts contracts nicely, but its translations and maths are clearly worse (an illustrative but typical result).

**Why it happens.** A large language model does not store each skill in its own corner. Every skill is spread across the **same shared weights**. Fine-tuning measures a loss only on the new data, so each update moves the weights in whatever direction helps legal text. Nothing in that loss says "keep maths working", so weights that maths relied on get pushed somewhere else. More epochs and a bigger learning rate push them further.

**How to avoid it.**
- **Mix in old data** (often called replay). Add some general examples, such as everyday chat, translation and maths, to the legal training set. The loss now also rewards the old skills, so the updates have to keep them working.

```python
import random
random.seed(0)
legal = [f"legal-{i}" for i in range(900)]
general = [f"general-{i}" for i in range(5000)]
train = legal + random.sample(general, 180)   # about 1 in 6 is old-style
random.shuffle(train)
print(len(train))   # 1080
```

(The mix ratio is illustrative; tune it with your tests.)
- **Use LoRA or another parameter-efficient method.** The base weights stay frozen and only a small add-on trains, so the model changes less and forgets less. It still forgets some.
- **Train gently**: a small learning rate and few epochs.
- **Test old skills.** Keep a general-skills test set and run it before and after fine-tuning. Forgetting you do not measure is forgetting you ship.

> Catastrophic forgetting is when fine-tuning on a new task sharply degrades old skills, because all skills share the same weights and the new loss ignores them. Mix in general data, use LoRA, train gently and test general skills before and after.
