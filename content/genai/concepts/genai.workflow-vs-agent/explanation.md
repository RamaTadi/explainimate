A **workflow** is an LLM app where ordinary code fixes the steps in advance. An **agent** is one where the model chooses the steps itself while it runs. Both can use the same model and tools; the difference is **who decides the next step**.

Why care: "When would you prefer a fixed workflow over an agent?" is a common judgment question.

**The smallest example: answering support tickets.**

- **Workflow.** The code says: classify the ticket with the LLM; if "refund", run the refund steps; if "delivery", look up tracking; then draft a reply with the LLM. The path is a fixed flowchart.
- **Agent.** The model gets the ticket and tools (look up order, refund, reship, send email) and decides which to call, in which order, in a loop.

Now an unusual ticket arrives: "My order arrived broken, *and* I was charged twice." The workflow's classifier picks one label, so the reply handles only one problem. The agent can see both problems and call the tools for each.

**The trade-off.**

| | workflow | agent |
|---|---|---|
| predictable | yes: same path each time | less: path varies |
| cost and speed | fewer model calls | more calls, slower |
| debugging | easy: you know the path | harder |
| unusual cases | misses what was not planned | can adapt |

**Why agents are less reliable.** Every decision the model makes is a chance to go wrong, and the chances multiply. If each step is right 95% of the time (an illustrative number), ten steps in a row are all right only about 60% of the time (0.95 multiplied by itself ten times). A workflow keeps most decisions in predictable code.

**The rule of thumb.** Start with the simplest design that works: one LLM call, then a workflow, and an agent only when the steps truly **cannot be known in advance**. Examples: debugging code or researching an open question. Repetitive jobs with known steps, like processing invoices, suit a workflow. Mixing is common: a workflow with a small agent inside one hard step.

> A workflow fixes the steps in code: predictable, cheap and easy to debug, but blind to unplanned cases. An agent lets the model choose steps: flexible, but slower, costlier and less reliable. I start simple and use an agent only when the steps cannot be known in advance.
