**Reinforcement learning (RL)** is learning by trial and error. Nobody shows the learner the right answer. It acts, gets a score, and slowly finds the behaviour that scores best.

Why care: "what is reinforcement learning, and how does it differ from supervised learning?" is a common question. RL also powers game-playing systems and robot control.

**The pieces**, in a tiny grid game:
- The **agent** is the learner: a robot in a 4 × 3 grid.
- The **environment** is everything it acts on: the grid, a wall, a goal and a pit.
- The **state** is what the agent observes now: which square it is on.
- An **action** is a choice it can make: up, down, left or right.
- The **reward** is a number the environment returns after each action. Here: −1 per step (shorter routes win), +10 for reaching the goal, −10 for falling into the pit.

**The loop.** At every step: the agent observes the state, picks an action, and the environment replies with the new state and a reward. One run from start to an ending square is an **episode**. The total reward of an episode is its **return**.

**Learning.** In the first episode the robot wanders and falls into the pit after 4 moves: return −1 − 1 − 1 − 10 = −13. Nobody said which move was the mistake; the agent must work that out. After many episodes it learns a route of 5 moves to the goal: return −4 + 10 = 6.

What it learns is a **policy**: a rule that says which action to take in each state, drawn as an arrow in every square. Policies are often **random**, like "go right with probability 0.9", so the agent keeps trying new moves.

**RL vs supervised learning.**

| | supervised | reinforcement |
|---|---|---|
| feedback | the correct label for each example | a reward, no correct answer |
| timing | immediate | often delayed until the end |
| data | a fixed dataset | created by the agent's own actions |

> "In reinforcement learning an agent interacts with an environment: it observes a state, takes an action and receives a reward and the next state. It learns a policy that maximises total reward. Unlike supervised learning there are no labels, rewards can be delayed, and the agent's actions create its own data."
