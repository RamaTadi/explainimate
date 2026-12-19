In the last phase of RLHF (reinforcement learning from human feedback), the LLM being trained, called the **policy**, is updated to earn high scores from a frozen **reward model**. The usual algorithm is **PPO** (proximal policy optimisation), with a **KL penalty** that keeps the policy close to where it started.

Why care: "What does PPO do in RLHF?" and "Why a KL penalty, and what is reward hacking?" are common mid and senior questions.

**The loop.** For each prompt, the policy writes an answer, the reward model scores it, and a **policy-gradient** update makes that answer's tokens more likely if it scored well, less likely if it scored badly.

**The danger: reward hacking.** The reward model is only a proxy, trained on a limited set of human choices. Chasing its score without limits, the policy drifts toward odd answers it overrates (very long, flattering, repetitive). The score rises while people like the answers less. This is **reward hacking**.

**The leash: the KL penalty.** Keep a frozen copy of the starting model, the **reference model**. **KL divergence** (Kullback–Leibler divergence) measures how far the policy's token probabilities have moved from the reference's. The training signal becomes:

```text
total = reward − β × KL
```

β (beta) sets how short the leash is. With β = 0.1 (illustrative numbers):

```text
answer         reward   KL    total
good, normal    2.0      3     1.7
hacked          3.5     25     1.0
```

The honest answer now wins. The penalty does not freeze the model; it makes large departures costly.

**What PPO adds.** Two things make updates stable:
- A **value model** predicts the total an answer to this prompt usually gets. The **advantage**, total minus that prediction, says whether this answer was better or worse than expected; that drives the update.
- **Clipping**: PPO limits how much any token's probability may change in one update (commonly to about 1.2× or 0.8× of before), so the policy moves in many small, safe steps.

**The cost.** Four large models in memory at once: the policy and value model being trained, and the frozen reference and reward models. That expense is one reason simpler methods such as DPO (direct preference optimisation) became popular.

> PPO updates the policy toward answers the reward model scores highly, using an advantage from a value model and clipped, small steps. A KL penalty against the frozen reference model, total = reward − β × KL, stops the policy drifting into reward hacking.
