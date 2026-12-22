**Human-in-the-loop** means an agent stops before a risky action and waits for a person to approve or reject it. An **approval gate** is the check in the code that causes that pause.

Why care: agents make mistakes, and some actions cannot be undone. "Which agent actions need human approval, and how would you build that?" is a standard design question.

**The smallest example.** An agent is asked to "clean up old test data". It reads the list of tables and counts rows freely. Then it asks to delete rows. Here the app pauses and shows a reviewer the exact action:

```python
RISKY = {"delete_rows", "send_email", "make_payment"}

def run_tool(call, tools, ask_human):
    if call["name"] in RISKY and not ask_human(call):
        return "rejected by reviewer"
    return tools[call["name"]](**call["args"])
```

The reviewer approves `delete_rows("orders_test")`. Later the agent asks for `delete_rows("orders")`, the real customer orders. The reviewer rejects it.

**How it works.**
1. The agent loop runs as usual: the model asks for a tool, the app runs it.
2. Before running, the app checks a **policy**: is this tool on the "needs approval" list?
3. If so, the loop **pauses**. A person sees the tool, its exact arguments and the agent's reason.
4. Approve: the tool runs. Reject: the text "rejected by reviewer" goes back to the model as the tool result, so it can change its plan.

**Put the gate in code, not in the prompt.** "Always ask before deleting" in the prompt is a request the model may ignore. It can also be overridden by **prompt injection**: instructions hidden in text the agent reads. The `if` in `run_tool` cannot be talked out of it.

**What needs approval?** Actions that are **irreversible**, **costly** or **visible to others**: deleting data, sending emails, payments, pushing code or deploying. Reading and searching can usually run freely.

**The trade-off.** Too many approvals and people click "approve" without reading, which is no protection at all. So gate only the risky actions, show the exact arguments, and remove tools the agent never needs. That last idea is **least privilege**: give the agent the smallest set of permissions that does the job.

> Risky actions pass an approval gate in the code that runs tools: the loop pauses, a person sees the exact action and approves or rejects, and a rejection goes back to the model. I gate only irreversible, costly or external actions, so reviewers still read each request.
