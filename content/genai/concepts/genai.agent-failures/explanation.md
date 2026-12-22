An agent runs a loop: the model picks a tool, the app runs it, the result goes back, repeat. Nothing in that loop guarantees it will stop, stay cheap or stay safe. Those guarantees come from guards you write in the app code.

Why care: "an agent loops or runs up cost: how do you guard against it?" is a standard agent interview question.

**How agents fail.**

1. **Loops.** The agent repeats the same failing action, because nothing it sees changes:

```text
turn 1  search("refund policy")  → no results
turn 2  search("refund policy")  → no results
turn 3  search("refund policy")  → no results   ...forever
```

2. **Runaway cost.** Every turn is another model call, and each call resends the whole growing conversation, so each step costs more than the last.
3. **Wrong or destructive actions.** It misreads the goal or a tool result and calls the wrong tool: deletes records to "clean up", emails a customer, pays an invoice twice.
4. **Compounding errors and false success.** One wrong assumption early makes every later step wrong, and the model still says "done".

**The guards.** Each one targets a failure:

- **Limits**: a maximum number of steps, a money or token **budget**, and a time limit. Hitting one ends the run with a clear "stopped" result.
- **Repeat detection**: the same tool with the same arguments three times? Stop, or tell the model to try something different.
- **Human approval** for irreversible or costly actions. The app pauses, shows a person the exact action, and runs it only if approved.
- **Check "done"** with something real, such as running the tests, instead of trusting the model's word.

**Limit the damage when something slips through.** Assume some mistakes will happen and make them small:

- **Least privilege**: give the agent only the tools the task needs, read-only by default, with access to just this user's data.
- Run code in a **sandbox**, an isolated environment that cannot touch real systems.
- Prefer reversible actions: drafts instead of sends, soft deletes instead of deletes.
- **Log every step** so you can replay failures and turn them into tests.

These guards live in the code that runs the tools. A prompt saying "don't loop" is a hope, not a guard.

> "Agents loop, run up cost, take wrong actions and compound errors. I enforce step, cost and time limits and repeat detection in code, require human approval for irreversible actions, verify 'done' with real checks, and use least privilege and sandboxes to limit damage."
