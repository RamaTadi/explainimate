A large language model (LLM) writes its reply **one token at a time**, so a long answer takes several seconds. **Streaming** sends each token to the app as soon as it is generated, instead of waiting for the whole reply.

Why care: "Why stream tokens to the user?" is a common question: the answer separates feeling fast from being fast.

**The smallest example.** A Python generator stands in for the model service:

```python
import time

def generate(answer):             # stands in for the model service
    for word in answer.split():
        time.sleep(0.2)           # each token takes time to compute
        yield word + " "

# without streaming: wait for everything, then show it
print("".join(generate("Paris is the capital of France.")))

# with streaming: show each piece the moment it arrives
for chunk in generate("Paris is the capital of France."):
    print(chunk, end="", flush=True)
```

Both print the same sentence after the same total time. The first shows nothing until the end; the second shows words as they come.

**How it works.** With streaming, the request's connection stays open. The service pushes small chunks as they are produced, and the app appends each one to the screen. On the web this is often **server-sent events**: a simple standard for a server to push a series of messages over one open connection.

**What changes and what does not.**
- **Time to first token** (TTFT, how long until the first piece appears) drops from seconds to a moment. The app **feels** much faster.
- The **total time** to the last token stays about the same. Streaming does not make the model faster.
- Users can **stop early** when the answer is going wrong, which saves tokens and money.

**The cost: partial output.**
- You cannot parse JSON until it is complete.
- Safety checks must handle partial text, or hold some text back first.
- An error can arrive halfway through an answer.

**Rule of thumb.** Stream user-facing chat and long text. Do not bother for background jobs, or when the app needs the complete output (such as a JSON object) before it can act.

> Streaming sends tokens as they are generated. Total time is the same, but time to first token drops, so the app feels fast and users can stop early. The trade-off is handling partial output, so I skip it for background jobs or when I need complete JSON.
