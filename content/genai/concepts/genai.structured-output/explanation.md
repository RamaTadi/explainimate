An app usually needs data from a large language model (LLM), not prose. **Structured output** means getting the reply in a fixed machine-readable shape, usually **JSON** (JavaScript Object Notation: text made of keys and values, like a Python dict).

Why care: "How do you get reliable JSON from an LLM?" is an everyday production question. One stray sentence in the reply crashes the code that reads it.

**The smallest example.**

```python
import json
schema = {                       # the shape the app needs
    "type": "object",
    "properties": {"name": {"type": "string"}, "amount": {"type": "number"}},
    "required": ["name", "amount"],
}
free_text = "Sure! Asha paid 500 rupees."
structured = '{"name": "Asha", "amount": 500}'

try:
    json.loads(free_text)
except json.JSONDecodeError:
    print("free text: not JSON")
data = json.loads(structured)
print(data["amount"] + 100)      # 600: a real number the code can use
```

**Three levels of reliability.**
1. **Ask in the prompt.** "Reply only with JSON with keys name and amount." This works most of the time. Sometimes the reply adds a greeting, wraps the JSON in a code block, misses a key or writes the amount as "500 rupees".
2. **JSON mode.** A request setting that guarantees the reply **parses** as JSON. It does not guarantee your keys or types.
3. **Structured outputs.** You send a **JSON schema** (a description of the required keys and their types, like `schema` above) with the request. The service makes the reply **match the schema**, typically by allowing only tokens that keep the output valid.

**A valid shape is not a correct answer.** The schema fixes the format, not the facts. The model can still return the wrong amount or invent a name. So the app still:
- parses the reply and validates it against the schema,
- checks business rules (amount above 0, a known customer),
- on failure, retries with the error message or flags the item for a human.

Keep schemas small and flat. Fewer, clearer fields mean fewer mistakes.

> Prompting for JSON works most of the time; JSON mode guarantees it parses; structured outputs make it match a schema I send. The format can be guaranteed but not the content, so I still validate, check business rules and retry or flag failures.
