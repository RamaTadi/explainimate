A **multi-agent system** uses several agents on one task. Usually a **manager agent** (also called an orchestrator) splits the task into subtasks, hands each one to a **specialist agent**, and merges what they send back.

Why care: interviewers ask "why use several agents?" and then "what goes wrong?".

**The smallest example.** Task: "Compare three laptops for a student, budget ₹60,000."

- **One agent** would search for all three laptops in one loop. Every search result piles into the same message list, so the context fills up and details get mixed, such as one laptop's battery life credited to another.
- **Multi-agent.** The manager writes three briefs and starts three specialist agents, one per laptop. Each has its own prompt, its own tools and a **fresh context** holding only its own laptop. They run in parallel and each returns a short summary. The manager merges the three summaries into a comparison and a recommendation.

**Why it can help.**
- **Focus**: each agent's context holds only its own subtask, so it stays small and clean.
- **Parallel work**: independent subtasks run at the same time, so the task finishes sooner.
- **Specialisation**: each agent gets only the prompt, tools and permissions its job needs.

**What goes wrong.**
- **Lost context in handoffs.** A specialist knows only what its brief says. If the manager writes "research laptop B" and leaves out the budget, the agent may come back with a ₹95,000 model. Every brief needs the goal, the constraints and the expected output format.
- **Cost multiplies.** Every agent makes its own model calls, so total tokens multiply.
- **Conflicts and duplicates.** Two agents may do the same work, or return answers that disagree.
- **Harder debugging.** A wrong answer can come from any agent or any handoff, so you need a trace of every agent's steps.

**The rule of thumb.** Start with **one agent with good tools**. Split into several only when subtasks are truly independent and can run in parallel, when one context would overflow, or when parts need different tools or permissions. More agents is not automatically better.

> A manager agent splits the task, gives each specialist a complete brief and fresh context, and merges their results. It helps with independent, parallel or context-heavy subtasks, but costs more and loses details in handoffs, so I start with one agent and split only when needed.
