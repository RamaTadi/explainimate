An **LLM agent** is a large language model (LLM) that works toward a goal by repeatedly choosing an action, running it with a tool and looking at the result, until the goal is met.

Why care: "What is an agent, and how is it different from a chatbot?" is one of the first questions in any GenAI interview.

**The smallest example.** A customer writes: "Has order 1042 shipped? If it is late, start a refund."

- A **chatbot** makes one LLM call and replies with text. It cannot see the order system, so the best it can say is "orders usually arrive in 5 to 7 days". Nothing happens in the real world.
- An **agent** gets the same model plus two **tools**: `lookup_order` and `start_refund`. A tool is an ordinary function in the app's code that the model may ask to use.

```text
step 1  model: call lookup_order(1042)   -> "shipped 12 days ago, not delivered"
step 2  model: call start_refund(1042)   -> "refund R-77 created"
step 3  model: "Your order is 12 days late. I started refund R-77."
```

**What makes it an agent.** Four parts:
1. **A goal**, given in plain words.
2. **Tools** the model can ask for. The model only *writes* the request; the app's code runs the function.
3. **A loop**: after each tool result, the app calls the model again with everything so far.
4. **The model chooses the next step.** Nobody wrote "look up, then refund" into the code. The model read the result "not delivered" and decided a refund was needed.

Point 4 is the real difference from a **workflow**, where ordinary code fixes the order of steps in advance and the model only fills in parts. An agent is more flexible, because it can handle cases nobody planned for. It is also less predictable, slower and more costly, since every step is another model call that can go wrong.

So agents suit open-ended tasks whose steps cannot be listed in advance: fixing a bug, researching a question, handling an unusual support case. Simple, repeatable tasks are better served by a chatbot or a fixed workflow.

> An agent is an LLM in a loop with tools and a goal: it chooses an action, the app runs the tool, the model reads the result and decides the next step until it is done. A chatbot replies once; in a workflow, code fixes the steps.
