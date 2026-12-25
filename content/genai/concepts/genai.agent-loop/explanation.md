The **agent loop** is the small piece of code at the heart of every agent: call the model, run the tool it asks for, add the result, and repeat until the job is done.

Why care: "Describe the agent loop" and "how does it stop?" come up in almost every agent interview.

**The smallest example.** Goal: "make the failing test pass".

```python
MAX_STEPS = 10

def run_agent(goal, llm, run_tool):
    messages = [goal]
    for step in range(MAX_STEPS):
        reply = llm(messages)              # think
        if reply["tool"] is None:
            return reply["text"]           # goal met
        result = run_tool(reply["tool"])   # act
        messages.append(result)            # observe
    return "stopped: step limit reached"
```

A run might look like this:

```text
turn 1  think: read the test     act: read_file   observe: expects add(2, 3) == 5
turn 2  think: fix add()         act: edit_file   observe: file saved
turn 3  think: check it          act: run_tests   observe: 1 passed
turn 4  think: done              no tool call  -> "Fixed: 1 test passes"
```

**The three moves.**
1. **Think.** The app calls the model with the goal and every message so far. The model decides the next step and writes a tool request (see function calling).
2. **Act.** The app runs that tool.
3. **Observe.** The app appends the tool's result to the messages, so the next "think" can see it.

The model keeps no memory between calls. Everything it knows about the task so far lives in that growing message list.

**How the loop stops.** There are two exits:
- **Goal met**: the model replies with plain text instead of a tool request. That text is the final answer.
- **A limit is hit**: a maximum number of steps, a cost budget or a time limit. Without one, a confused agent can repeat the same failing action forever and keep spending money.

**Two costs to remember.** Every turn is another model call, so long tasks are slow. And the message list grows each turn, so each call sends more tokens and costs more. A very long run can even outgrow the context window, the most text the model can read at once.

The model's "done" is also only its own claim. Good agents finish with a check, such as running the tests, rather than trusting it blindly.

> The agent loop is think, act, observe: call the model with all messages, run the tool it requests, append the result, repeat. It ends when the model answers without a tool call or when a step, cost or time limit is hit.
