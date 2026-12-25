**Q-learning** is a reinforcement learning method that learns how good each move is in every situation, stores these scores in a table, and picks the move with the best score.

Why care: "what does the Q-table store?" and "how does Q-learning explore?" are standard RL interview questions.

**The Q-value.** Q(s, a), "the quality of action a in state s", estimates the **total future reward** if the agent takes action a in state s and then keeps acting well. Q is a **value function**: an estimate of future reward. The **Q-table** has one row per state and one column per action, all starting at 0.

**The update.** After each step (state s, action a, reward r, next state s′):

Q(s, a) ← Q(s, a) + α × [ r + γ × max Q(s′, ·) − Q(s, a) ]

- r + γ × max Q(s′, ·) is the **target**: the reward just received plus the best value the agent expects from the next state.
- γ (gamma), the **discount**, between 0 and 1, makes later rewards count a bit less.
- α (alpha), the **learning rate**, says how far to move toward the target each time.

**Values flow backwards.** A corridor of four squares leads to a goal worth +1; other moves give 0. With α = 0.5 and γ = 0.9, and an agent that walks right each episode:
- Episode 1: only the last move sees the reward. Q(square 4, right) becomes 0.5.
- Episode 2: square 3's "right" now looks ahead to square 4's 0.5: it becomes 0.5 × 0.9 × 0.5 = 0.225.
- Each episode the value reaches one square further back.

Eventually they settle near 1, 0.9, 0.81 and 0.73: the reward, discounted once per extra step.

**Acting.** The **policy** is: in each state, pick the action with the highest Q-value. Always doing that never tests other moves, so it uses **epsilon-greedy**: with a small probability ε it picks a random action instead, to **explore**.

With too many states for a table, a neural network estimates Q instead: a deep Q-network.

> "Q-learning stores Q(s, a), the expected total discounted reward of taking action a in state s and then acting optimally. After each step it moves Q toward reward plus γ times the best next Q, so values flow back from rewards. It acts greedily on Q with epsilon-greedy exploration."
