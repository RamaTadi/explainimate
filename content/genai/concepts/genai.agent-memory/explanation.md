An agent has two kinds of memory. **Short-term memory** is whatever is in its context window right now. **Long-term memory** is an outside store it writes facts to and reads them back from, across sessions.

Why care: the model itself remembers nothing between calls. "What kinds of memory can an agent have?" tests whether you know where an agent's knowledge actually lives.

**The smallest example.** On Monday a user tells a cooking assistant: "I'm vegetarian." On Friday, in a new session, they ask: "Suggest a dinner recipe." The new session starts with an empty context. Without long-term memory, the agent might suggest chicken.

```text
Monday   user: "I'm vegetarian."   -> agent saves: "user is vegetarian"
         (session ends, context cleared)
Friday   user: "Suggest a dinner recipe."
         search memory -> "user is vegetarian"  (added to the prompt)
         agent: "Try a chickpea curry."
```

**Short-term memory.** The messages of the current session plus a **scratchpad**: notes the agent keeps for the task in progress, such as its plan and what is done. It is fast and always visible to the model. But it is limited by the context window, the most text the model can read at once. On a long task, older turns are summarised or dropped. When the session ends, it is gone.

**Long-term memory.** A store outside the model, often a vector database, which finds the stored items closest in meaning to a query.
1. **Write.** When the agent learns a lasting fact, it saves a short note. The note is turned into an embedding (a list of numbers that captures meaning) and stored.
2. **Retrieve.** On a new request, the app searches the store with the request text and gets back the few most similar notes.
3. **Use.** Those notes are pasted into the prompt, so the model can see them. This is the same idea as retrieval-augmented generation (RAG), applied to the agent's own notes.

**What to be careful about.**
- **Decide what to save.** Lasting facts, preferences and decisions, not every message. Saving everything clutters search results.
- **Memories go stale or are wrong.** If the user starts eating fish, update or delete the old note.
- **Privacy.** Stored memories are personal data. Let users see and delete them.

> Short-term memory is the context window: this session's messages and scratchpad, limited and lost at the end. Long-term memory is an outside store, often a vector database: the agent writes lasting facts and retrieves the relevant ones into the prompt later.
