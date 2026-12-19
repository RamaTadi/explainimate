**DPO (direct preference optimisation)** teaches a model which answers people prefer using preference pairs directly, with no separate reward model and no reinforcement-learning loop.

Why care: "How is DPO simpler than RLHF?" is a common follow-up whenever RLHF comes up.

**The starting point.** RLHF (reinforcement learning from human feedback) uses **preference pairs**: one prompt, an answer people chose and an answer they rejected. It first trains a reward model to score answers, then runs a reinforcement-learning loop where the model writes answers and is pushed toward high scores. That is two stages and several models that must stay in balance.

**The DPO idea.** Skip the scorer. For each pair, adjust the model directly so that:
- the **chosen** answer becomes more likely;
- the **rejected** answer becomes less likely.

"More likely" is measured against a **reference model**: a frozen copy of the model as it was before this training. The loss looks at how much the model has raised the chosen answer compared with the reference, minus how much it has raised the rejected one. A bigger gap means a lower loss.

```python
import math

def dpo_loss(p_chosen, ref_chosen, p_rejected, ref_rejected, beta=0.5):
    margin = beta * (math.log(p_chosen / ref_chosen)
                     - math.log(p_rejected / ref_rejected))
    return -math.log(1 / (1 + math.exp(-margin)))

print(f"{dpo_loss(0.2, 0.2, 0.2, 0.2):.2f}")   # 0.69  untrained: no gap yet
print(f"{dpo_loss(0.4, 0.2, 0.05, 0.2):.2f}")  # 0.30  chosen up, rejected down
```

Each `p` is the probability the model gives the whole answer (illustrative numbers). The setting **beta** controls how far the model may drift from the reference. Comparing against the reference stops it from wrecking its language skills just to push one answer down.

**The trade-off.** DPO is ordinary supervised-style training on a fixed dataset: one stage, two models (the trained one and the frozen reference), stable and cheap. RLHF is more complex but can score fresh answers the model writes during training, which DPO, learning only from fixed pairs, cannot.

> DPO trains directly on preference pairs: it raises the probability of the chosen answer and lowers the rejected one, relative to a frozen reference copy. It removes RLHF's reward model and reinforcement-learning loop, so it is simpler and more stable.
