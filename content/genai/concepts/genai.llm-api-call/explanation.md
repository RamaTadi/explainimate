An app talks to a hosted large language model (LLM) with an **API call**: it sends one request over the network and gets one response back. An API (application programming interface) is just a fixed format for that request and response.

Why care: "What parameters does a chat completion take?" and "What is a stop sequence?" are common fresher questions, and misreading the response causes real bugs.

**The request.** Field names differ a little between providers; the ideas are the same everywhere.

```python
request = {
    "model": "chat-model",                 # which model to run
    "messages": [{"role": "user", "content": "List 3 fruits."}],
    "max_tokens": 50,                      # cap on reply length, in tokens
    "stop": ["4."],                        # end the reply if this appears
}
```

- **model** and **messages**: which model, and the conversation so far (system, user and assistant turns).
- **max_tokens**: the most tokens the reply may contain. It limits length, waiting time and cost.
- **stop**: one or more stop sequences. The moment the output would contain one, generation ends, and the stop text is left out.
- Sampling settings such as temperature can also go here; they have their own lessons.

**The response.**

```python
response = {
    "text": "1. Apple\n2. Mango\n3. Kiwi\n",
    "finish_reason": "stop",
    "usage": {"input_tokens": 12, "output_tokens": 9},  # illustrative counts
}
```

The model was about to write `4.`, matched the stop sequence, and stopped. The **finish reason** says why it ended:
- `stop`: it finished naturally or hit a stop sequence.
- `length`: it hit `max_tokens` and was cut off, possibly mid-sentence.

**Usage** reports the input and output tokens you are billed for.

**Rules of thumb.**
- `max_tokens` is a hard cut, not a request to be brief. Ask for brevity in the prompt.
- Always check the finish reason. A `length` result may be half an answer or broken JSON (a structured data format); retry or handle it instead of showing it as complete.

> A request sends the model name, the messages, a max_tokens cap and optional stop sequences. The response returns the text, a finish reason, stop or length, and token usage. Check the finish reason before trusting the text.
