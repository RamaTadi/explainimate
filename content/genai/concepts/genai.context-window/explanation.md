A large language model (LLM) can only read a limited amount of text at once. That limit is its **context window**: the maximum number of tokens (small chunks of text) the model can see in one call.

Why care: "What is a context window?" and "What happens when you exceed it?" are standard fresher questions, and the answer explains why long chats "forget" things.

**One window for everything.** The window must hold the whole input (system message, the conversation so far, any pasted documents) **and** the reply. The model writes its reply one token at a time and each new token joins the same sequence, so a nearly full prompt leaves little room for the answer. Real windows hold from thousands to hundreds of thousands of tokens, but they are always finite.

**Outside the window means gone.** The model has no other memory. Any token outside the window simply does not exist for it. Here is a toy window of 8 tokens, treating each word as one token:

```python
window = 8
tokens = ["I", "am", "Ada", ".", "I", "love", "green", "tea", "and", "long", "walks"]
visible = tokens[-window:]          # keep only the newest 8
print(visible)
# ['.', 'I', 'love', 'green', 'tea', 'and', 'long', 'walks']
print("Ada" in visible)             # False
```

Ask this model "What is my name?" and it cannot answer: "Ada" fell out of view. It did not forget gradually; the word is just not in its input any more.

**What happens when you go over.** One of two things:
- The request is **rejected** with an error saying the input is too long.
- The application **truncates**: it drops the oldest tokens so the rest fits. That is what chat apps often do quietly, which is why an early detail can vanish in a long conversation.

**Rules of thumb.**
- Budget the window: input tokens plus the reply cap must fit.
- Put what the model must use inside the window, and never assume it remembers anything that was cut.
- When a chat gets long, trim, summarise or retrieve deliberately instead of letting the oldest text fall off.

> The context window is the most tokens a model can read at once, counting the prompt and the reply together. Anything outside it does not exist for the model: an over-long request fails or the oldest tokens are dropped.
