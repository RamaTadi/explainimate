A production LLM app is more than "the app calls the model". Each request passes through a few standard parts that keep it **secure, affordable and working when the model service has a bad day**.

Why care: "Sketch a production chatbot architecture" and "How do you handle rate limits and outages?" are common first system-design questions for LLM roles.

**The path of one chat message.**

1. **Client**: the browser or phone app. It sends the user's message to *your* server, never straight to the model.
2. **Backend**: your server. It checks who the user is and holds the **API key** (the secret password for the model service). A key shipped inside the app can be copied and abused.
3. **Prompt builder**: assembles the real prompt: system instructions, recent chat history, any retrieved documents, then the user's message.
4. **Rate limiter**: caps how many requests each user may send per minute, so one user (or a bot) cannot burn through your budget. The model provider also has **rate limits**: a maximum number of requests or tokens per minute for your account.
5. **LLM call**: the request to the model service, with a **timeout** (give up after, say, 30 seconds) so a stuck call does not hang forever. The answer is usually streamed back to the client.

**When the call fails.**
- The provider may answer **429 "Too Many Requests"** (you hit its rate limit), return a server error, or time out. These are usually temporary.
- So **retry**, but not instantly. Use **exponential backoff**: wait 1 s, then 2 s, then 4 s, plus a little random extra so thousands of clients do not retry in the same instant.
- Retry only a few times. Then switch to a **fallback**: a second model or provider that can answer, or a polite "please try again" message.

```python
import random, time
def call_llm(prompt):           # stand-in: None means 429 or timeout
    return None
def call_fallback(prompt):
    return "fallback answer"

reply = None
for wait in [1, 2, 4]:
    reply = call_llm("Hi")
    if reply: break
    time.sleep(wait + random.random())   # backoff plus random extra
if reply is None:
    reply = call_fallback("Hi")
print(reply)                    # fallback answer
```

**What to check.** Test that the fallback really works and gives acceptable answers, and log every retry and fallback so you notice when the main model is struggling.

> A production LLM app routes requests through a backend that hides the API key, a prompt builder and a rate limiter, then calls the model with a timeout, retries temporary errors with exponential backoff, and falls back to another model when retries run out.
