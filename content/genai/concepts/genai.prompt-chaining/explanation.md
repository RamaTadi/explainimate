**Prompt chaining** splits one big task into a **pipeline of small prompts**. Each prompt does one job, and its output becomes part of the next prompt's input. Splitting a task this way is called **task decomposition**.

Why care: "Why split a task over several prompts?" comes up whenever an interviewer asks how you would build a real LLM (large language model) feature.

**The problem with one big prompt.** "Read this email, list the facts, decide if it is about a refund or a delivery, and write a polite reply under 80 words." One prompt juggling four jobs often **drops one**: the reply forgets the order number, or skips the label.

**The chain.**
1. **Extract** the facts from the email.
2. **Classify** the issue: refund, delivery or other.
3. **Draft** a reply from the facts and the label.
4. **Check** the reply: short enough, order number present.

```python
def llm(prompt: str) -> str: ...  # stand-in: sends one prompt, returns the reply text

facts = llm(f"List the facts in this email, one per line:\n{email}")
kind = llm(f"Classify as refund, delivery or other. One word.\n{facts}")
if kind.strip() not in {"refund", "delivery", "other"}:
    kind = "other"  # code checks the output between steps
reply = llm(f"Write a short, polite reply about a {kind} issue using:\n{facts}")
```

**Why it helps.**
- **One job per prompt** is easier for the model to follow.
- **Code runs between steps**: it can validate an output, retry, or branch (a refund could go to a different prompt).
- **You can see inside.** When the final reply is wrong, read each step's output, find the step that failed, and fix just that prompt.
- Each step can be tested on its own, and easy steps can use a cheaper model.

**Trade-offs.**
- More calls means **more latency and cost**.
- A mistake early in the chain **flows downstream** unless a check catches it.
- More pieces to maintain. For a simple task, one prompt is fine.

> Prompt chaining splits a task into small prompts whose outputs feed the next. Each step is simpler, checkable by code and debuggable on its own; the price is more calls, more latency, and early errors that flow downstream.
