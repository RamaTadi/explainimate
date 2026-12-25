A large language model (LLM) does not remember you. Each call is **stateless**: the model reads the input it is given, writes a reply, and keeps nothing afterwards. Its weights do not change and there is no hidden session memory.

Why care: "How does a chatbot remember?" is a classic fresher question, and the answer explains why long chats get slower and more expensive.

**Where the memory really lives.** The memory is in the **application**. The app stores the conversation as a list of messages (system, user and assistant turns). On every new turn it appends the user's message and sends the **whole list** again; the reply is then added to the list for next time.

```python
history = [{"role": "system", "content": "You are a helpful assistant."}]

def chat(user_text):
    history.append({"role": "user", "content": user_text})
    reply = call_model(history)      # placeholder for the API call; sends the WHOLE list
    history.append({"role": "assistant", "content": reply})
    return reply

chat("Hi, I'm Ada.")
chat("What's my name?")              # works: "Hi, I'm Ada." is re-sent in this call
```

If the app sent only `"What's my name?"`, the model would have no way to know the answer. "Remembering" is really **re-reading**.

**What it costs.** Every call re-sends all earlier turns:
- **Input tokens grow each turn.** With about 20 tokens per message (illustrative), call 1 sends 40 input tokens and call 5 sends 200. You pay for, and wait for, the whole history every time.
- **The history eventually fills the context window**, the most tokens the model can read at once. Then the app must trim, summarise or retrieve older turns.

**Rules of thumb.**
- Never assume the model saw something you did not send in this call.
- Store history in your app (or a database) per user session; the model will not keep it for you.
- Different users must get different histories; mixing them leaks one user's chat into another's.
- Watch input tokens grow on long chats, and plan how to shorten history before it hits the window.

> LLM calls are stateless. A chatbot remembers only because the app stores the conversation and re-sends the full history with every new message, so input tokens grow each turn until the context window forces trimming or summarising.
