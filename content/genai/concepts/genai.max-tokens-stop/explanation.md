A large language model (LLM) writes its reply in a **loop**: each turn it gives every candidate token a score, picks one, and appends it. Stop sequences, `max_tokens` and penalties are the controls that act inside that loop.

Why care: "What is a stop sequence?" and "Frequency vs presence penalty?" are common interview questions, and these settings fix two everyday bugs: replies that run on and replies that repeat.

**When the loop stops.** After every new token, three checks run:
- **End token.** The model produced its special end-of-reply token. It finished naturally; the finish reason is `stop`.
- **Stop sequence.** The text now contains a string you listed. Generation ends and the stop text is trimmed off; the finish reason is also `stop`. A classic use is `"\nUser:"`, so the model cannot invent the user's next turn.
- **max_tokens.** The reply reached the cap. It is cut wherever it is, maybe mid-sentence; the finish reason is `length`.

**How penalties work.** They change the scores before the pick. A higher score means a more likely token.

```python
def penalised(score, count, frequency_penalty, presence_penalty):
    # count = how many times this token already appears in the text
    return score - count * frequency_penalty - (count > 0) * presence_penalty

print(penalised(2.0, 3, 0.5, 0.0))   # 0.5  frequency: grows with every repeat
print(penalised(2.0, 3, 0.0, 0.5))   # 1.5  presence: one fixed cut
```

The reply so far is "This is very very very". The word "very" has the top score, 2.0, and a 0.41 chance (illustrative numbers). A **frequency penalty** of 0.5 subtracts 0.5 for each of its three uses, so its chance falls to 0.14 and "good" becomes the favourite. A **presence penalty** of 0.5 subtracts 0.5 once, because the word has appeared at all. That nudges the model toward new words and topics rather than punishing heavy repeats.

**Rules of thumb.**
- Use stop sequences to end structured output exactly where you want it.
- Keep penalties small. Large values push the model away from words it genuinely needs, such as a person's name or "the".

> After each token the loop stops on the end token, a stop sequence (trimmed off) or max_tokens (finish reason length). Frequency penalty lowers a token's score per repeat; presence penalty lowers it once it has appeared.
