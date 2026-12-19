LLM providers charge **per token**: you pay for every token you send in and every token the model writes back.

Why care: cost is the first question in any real LLM project, and "why do non-English texts cost more?" is a common interview question.

**Why tokens, not requests?** The model does work for each token. It reads every input token, and it writes its reply one token at a time, running the whole model once per new token. More tokens means more computing, so the price follows the token count.

**Two prices.** A bill has two parts:

- **Input tokens**: everything you send, including instructions and any earlier chat messages you resend.
- **Output tokens**: the reply. These usually cost more per token, because they are produced one at a time.

```python
# illustrative prices: $3 and $15 per million tokens
def cost(n_in, n_out, p_in=3e-6, p_out=15e-6):
    return n_in * p_in + n_out * p_out

print(round(cost(1200, 400), 4))  # 0.0096 dollars
```

Under a cent looks tiny. At a million requests a day it is $9,600 a day. In a chat, every turn resends the whole history, so input tokens grow turn by turn.

**Counting tokens.** Count with the same tokenizer the model uses, because each tokenizer splits text differently. The API's response also reports how many tokens a call used. A rough rule for English: one token is about 4 characters, or three quarters of a word.

**Why other languages cost more.** A tokenizer learns its pieces from training text, which is mostly English. Common English words become single tokens. Words in other scripts, such as Hindi, often split into many small pieces or even single bytes. An illustrative example:

```text
"Where is the nearest train station?"   ->  7 tokens
the same question in Hindi              ->  about 24 tokens
```

Same meaning, several times the tokens. That means a higher bill, a context window that fills faster, and slower replies.

> "APIs charge per token because the model's work grows with token count: input tokens at one price, output tokens usually higher. Count with the model's own tokenizer. Non-English text often splits into more tokens, so it costs more."
