**Function calling** (also called **tool use**) lets a large language model (LLM) ask your app to run a function, such as checking the weather, and then use the result in its answer.

Why care: every agent is built on it, and interviewers often check one point: **who actually runs the function?** Your code does, never the model.

**The smallest example.** The app sends the model the user's question plus a **tool description**: the function's name, a sentence saying what it does, and a JSON schema (a description of the required arguments and their types). Instead of answering in prose, the model replies with a JSON tool request. Your code then does this:

```python
import json

def get_weather(city):            # an ordinary Python function
    return {"city": city, "temp_c": 31, "rain": False}

TOOLS = {"get_weather": get_weather}

reply = '{"name": "get_weather", "arguments": {"city": "Pune"}}'  # from the model
call = json.loads(reply)
result = TOOLS[call["name"]](**call["arguments"])   # your code runs it
print(result)   # {'city': 'Pune', 'temp_c': 31, 'rain': False}
```

**The round trip, step by step.**
1. The app sends the question and the tool list.
2. The model decides a tool would help and writes a tool request: which function, with which arguments.
3. The app parses the request, checks it and **runs the real function**.
4. The app adds the result to the conversation as a tool message and calls the model again.
5. The model reads the result and writes the final answer: "Yes, 31°C and dry in Pune."

The model only produces text. It was trained to write a tool request when a listed tool fits, in the exact JSON shape the schema describes. Everything that touches the outside world happens in your code.

**What can go wrong, and the rule.** The model can pick the wrong tool, invent an argument or fill in a wrong value. So the app:
- validates the request against the schema before running anything,
- on an error, sends the error message back as the tool result, so the model can correct itself,
- exposes only the tools the task needs, with the smallest permissions that work.

Good tool names and descriptions matter: the model chooses tools by reading them.

> I describe each tool with a name, a description and a JSON schema. The model replies with a JSON request; my code validates it, runs the function and sends the result back; the model then writes the answer. The model never executes anything itself.
