An **orchestration framework** is a library that gives you ready-made building blocks for LLM apps and agents: the agent loop, tool wiring, memory, prompt templates and connectors. LangChain is the best-known example; LlamaIndex and others are similar.

Why care: interviewers ask "what does a framework like LangChain give you?" and then "what are the downsides?".

**What you would write by hand.** The agent loop itself is short: call the model, run the requested tool, append the result, repeat. Around it, a real app also needs tool descriptions for every function, retries on errors, conversation memory, logging, and code to talk to a vector database or a different model provider. That surrounding code is where the work is.

**What a framework gives you.** The same agent, in an illustrative framework-style API (not any real library's exact names):

```python
agent = Agent(
    model=chat_model,
    tools=[get_weather, search_docs],   # plain Python functions
    memory=ConversationMemory(),
)
answer = agent.run("Is it hot in Pune?")
```

Behind `agent.run`, the framework turns each function into a tool description, builds the prompt from its own templates, runs the loop, stores the memory and handles retries.

**The layers.** Your code calls the framework; the framework calls the model's API. Each layer adds behaviour you did not write, including **hidden prompt text** wrapped around yours.

**Benefits.**
- **Fast prototypes**: a working agent in a few lines.
- **Ready integrations**: switching models or vector databases is often a one-line change.
- **Common patterns built in**: retrieval, memory, tracing (recording every step of a run so you can inspect it later).

**Downsides.**
- **Hidden behaviour.** When the agent misbehaves, the real prompt is partly the framework's. You must trace it to see what the model actually received.
- **More layers to debug**, and errors from deep inside the library.
- **A fast-changing interface**, so upgrades can break code, and you get tied to its way of doing things.
- **Overkill for simple tasks**: one model call does not need a framework.

**The rule of thumb.** Learn the plain loop first; it is only a few lines. Use a framework for prototypes and integrations. Keep the core logic in your own code when you need tight control, and always log the exact prompts and tool calls.

> A framework like LangChain provides the agent loop, tool wiring, memory, prompt templates and connectors, which speeds up prototyping. The cost is abstraction: hidden prompts, more layers to debug and a changing interface. I understand the plain loop and always trace what reaches the model.
