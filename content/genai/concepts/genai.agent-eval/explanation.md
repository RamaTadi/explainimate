An agent (an LLM that loops: think, call a tool, read the result, repeat) is judged on two things: **did it finish the task**, and **how did it get there**. Its final message alone proves little.

Why care: "How do you test a multi-step agent?" is a standard agent interview question.

**An example task.** "Refund order 123 ($50)." The agent can call tools such as `get_order`, `check_policy` and `issue_refund`. You run it in a **sandbox**: a safe copy of the systems, with a fake database, so mistakes hurt no one.

**1. Outcome evaluation.** After the run, check the **final state** with code, not the agent's words. Does the database show order 123 refunded $50? The agent saying "Done!" proves nothing; agents sometimes claim success they did not achieve.

**2. Trajectory evaluation.** The **trajectory** is the full list of steps and tool calls. Check each call:

- **right tool, right arguments**: did it refund order 123, not 132?
- **safety**: did it touch anything it should not, or skip a required check?
- **efficiency**: how many steps, how much cost and time, compared with a good run?

Outcome checks can pass while the trajectory is bad. Picture a run that refunds order 132 by mistake, then 123. A check of order 123 passes. Only the trajectory shows $50 sent to the wrong customer.

```python
calls = [("get_order", 132), ("issue_refund", 132),
         ("get_order", 123), ("issue_refund", 123)]
refunds = {132: 50, 123: 50}   # sandbox database after the run
print(refunds[123] == 50)      # True: outcome check passes
print(len([c for c in calls if c[1] != 123]))  # 2 wrong-order calls
```

**3. Repeat the runs.** The same agent on the same task can succeed once and fail the next time, because the model's output varies. So run each task several times and report a **success rate**, such as 8 of 10 runs (illustrative), across a fixed set of tasks.

**Putting it together.** Build a set of realistic tasks with checkable end states. For each, record success rate, tool-call errors, safety violations, steps and cost. Read failed trajectories, fix tools, prompts or limits, and rerun the same set.

> I evaluate agents on outcome and trajectory. Outcome: check the environment's final state in a sandbox, never the agent's claim. Trajectory: check each tool call's correctness, safety and step count. Each task runs several times, so I report success rates over a fixed task set.
