**Policy gradient** methods train the agent's behaviour directly. A neural network, the **policy network**, takes the state and outputs a **probability for each action**. The agent samples an action from those odds. After an episode, training makes actions that led to a high total reward more likely, and the others less likely.

Why care: "value-based vs policy-based RL?" and "why use a baseline?" are common RL interview questions, and policy gradients are the family behind the methods used to fine-tune chat models from human feedback.

**Value-based vs policy-based.** Q-learning is **value-based**: it learns a score for every action, then picks the best. Policy-based methods skip the scores and learn the action probabilities themselves. That makes it natural to handle continuous actions, like how far to turn a wheel, and deliberately random policies.

**The rule** (the REINFORCE algorithm). For each action taken in an episode:

change in weights ∝ (return − baseline) × gradient of log P(action taken)

The **return** is the episode's total reward. The gradient of log P(action) is the direction in weight space that makes that action more likely; backpropagation computes it, just as in supervised training. So the update pushes each taken action **up** if the episode beat the baseline, and **down** if it did worse.

**An example** (illustrative). Three actions start at 33% each. The **baseline** is the average return so far: 6.
- Episode 1 takes "left" and returns 10: 4 above the baseline. One step raises "left" to about 48%.
- Episode 2 takes "stay" and returns 2: 4 below. "Stay" drops from about 26% to 15%.

**Why the baseline matters.** Without it, every return here is positive, so every action taken gets pushed **up**. After episode 2, "stay" would rise from 15% to 22% even though it led to a poor result. Only the size of the push differs, so learning depends on lucky and unlucky episodes. The updates jump around a lot: high **variance**. Subtracting a baseline keeps the expected direction of learning the same but makes below-average episodes push down, so updates are far less noisy. A learned estimate of each state's value makes an even better baseline.

> "Policy gradients learn action probabilities directly, raising the log-probability of actions in proportion to how much the episode's return beat a baseline. The baseline doesn't change the expected update but greatly cuts its variance."
