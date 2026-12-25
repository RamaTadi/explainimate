A chat with a large language model (LLM) is sent as a **list of messages**, and every message carries a **role**: system, user or assistant.

Why care: "What is a system prompt?" is one of the first questions in any LLM-application interview, and the answer explains how every chatbot is built.

**The three roles.**
- **System**: standing instructions written by the app developer, such as "You are a concise tutor." The end user usually never sees it.
- **User**: what the person typed.
- **Assistant**: the model's own earlier replies, sent back so it can see the conversation so far.

**The smallest example.** Here is a chat as an app stores it, joined the way the model sees it. The `<role>` markers are illustrative; each model family has its own special marker tokens.

```python
messages = [
    {"role": "system", "content": "You are a concise tutor."},
    {"role": "user", "content": "What is a token?"},
    {"role": "assistant", "content": "A small chunk of text."},
    {"role": "user", "content": "Give an example."},
]
prompt = "".join(f"<{m['role']}> {m['content']}\n" for m in messages) + "<assistant>"
print(prompt)
# <system> You are a concise tutor.
# <user> What is a token?
# <assistant> A small chunk of text.
# <user> Give an example.
# <assistant>
```

**Why it works.** The model has no separate slots for system and user. Before it runs, the message list becomes **one long text** with markers between the roles. The text ends with an open assistant marker, so the model does what it always does: it predicts the next words, and those words become the new assistant reply.

During **instruction tuning** (training on example conversations) the model learned what the markers mean: follow the system message, answer the latest user message, stay in the assistant voice. That is why a system message steers every reply.

**Rules of thumb.**
- Put lasting rules and format requirements in the system message; put the task in the user message.
- The model sees only the messages in this list. Anything not in the list, it does not know.
- Roles are guidance, not a lock: a system message is still just text the model reads.

> A chat is a list of system, user and assistant messages. They are joined into one prompt with role markers, and the model continues it as the assistant. The system message sets the developer's standing instructions.
