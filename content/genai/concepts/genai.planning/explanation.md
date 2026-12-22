**Planning** means an agent first breaks a goal into an ordered list of small steps, then works through that list. Breaking a goal into steps is called **task decomposition**.

Why care: "How does an agent handle a multi-step task?" is a standard question, and the strong answer includes what happens when a step fails.

**The smallest example.** Goal: "Email my manager last week's sales by region." The agent first writes a plan:

```text
1. query last week's sales from the "sales" table
2. total them by region
3. draft the email
4. send it to the manager
```

Step 1 fails: there is no table called "sales". The agent **re-plans** the remaining steps:

```text
1. list the tables                        (new)
2. query last week's sales from "orders_daily"  (changed)
3. total them by region
4. draft the email
5. send it to the manager
```

Then it works through the new list and ticks each step off.

**How it works.**
1. **Plan.** The model is asked to write the steps before doing anything. Each step should be small enough for one or two tool calls.
2. **Execute.** The agent loop runs each step: call the model, run the tool, check the result.
3. **Track.** Finished steps are marked done, so the agent always knows what is left. The plan stays in the messages, so the model can re-read it.
4. **Re-plan.** If a step fails or a result changes the picture, the model rewrites the *remaining* steps using what it learned. Finished work is kept.

**Why plan at all?** Without a plan, a step-by-step agent decides only the next move each time. On long tasks it can wander, repeat work or forget part of the goal, such as never sending the email. A written plan keeps it on track, shows progress, and lets a person **review the plan** before anything risky runs.

**The trade-off.** A plan is a guess made before the agent has seen any results, so it goes stale. Two mistakes are common: following an outdated plan blindly, and planning in too much detail too early. Keep plans short, and re-plan after every failure or surprise.

> For a multi-step task the agent decomposes the goal into an ordered plan, executes it step by step and tracks progress. When a step fails or reveals something new, it re-plans the remaining steps with the new information instead of pushing on blindly or giving up.
