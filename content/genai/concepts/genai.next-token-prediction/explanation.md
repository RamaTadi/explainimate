An LLM (large language model) writes text **one token at a time**. A **token** is a small chunk of text, often a whole word, sometimes part of one or a punctuation mark.

Why care: "How does an LLM generate text?" is a core fresher question, and this loop explains randomness, cost, speed and many of the model's mistakes.

**The loop.** Give the model the prompt "The sky is". It reads all of it and outputs a **probability distribution**: a number between 0 and 1 for every token it knows, adding up to 1. Illustrative numbers:

```text
"The sky is"  ->  blue 0.62   clear 0.15   dark 0.10   falling 0.05 ...
pick "blue"   ->  "The sky is blue"
"The sky is blue"  ->  "." 0.45   and 0.25   today 0.15 ...
pick "."      ->  "The sky is blue."
```

Each round:
1. Read **all** the text so far: the prompt plus everything already written.
2. Score every possible next token.
3. **Pick** one: the most likely, or a random draw weighted by the probabilities.
4. Append it and go again.

It stops when it picks a special **end token**, a marker that means "done", or when it hits a length limit set by the app.

**Consequences.**
- **Different answers to the same prompt.** With a random draw, "clear" wins 15% of the time in the example above, and every later token follows from that choice.
- **No going back.** The model never edits what it already wrote. An early wrong token steers the rest.
- **Long answers take longer.** One full pass through the model per token.

**"Is it just autocomplete?"** The mechanism is the same as your phone's keyboard suggestions: predict the next piece of text. The difference is scale. To predict the next token well across books, code and conversations, a model with billions of parameters has to capture grammar, facts and patterns of reasoning. Asked "The capital of France is", it gives "Paris" a high probability because it learned the fact. But it is still predicting plausible text, not checking truth.

> "An LLM generates one token at a time: it reads all the text so far, outputs a probability for every possible next token, picks one, appends it and repeats until an end token. It is autocomplete in mechanism, but scale makes the predictions capture knowledge and reasoning patterns."
