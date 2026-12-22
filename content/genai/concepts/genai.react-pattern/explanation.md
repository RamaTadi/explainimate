**ReAct** (short for *reason + act*) is a way of running an agent where the model alternates between writing a short **thought**, taking an **action** with a tool, and reading the **observation** (the tool's result), until it can answer.

Why care: "What is ReAct?" is a common agent question, and it explains why agents both reason and use tools instead of doing only one.

**The smallest example.** Question: "Is it above 30°C right now in the city where the Taj Mahal is?"

```text
Thought:     The Taj Mahal is in Agra. I need Agra's current temperature.
Action:      get_weather("Agra")
Observation: 34°C, clear
Thought:     34 is above 30, so the answer is yes.
Answer:      Yes, it is 34°C in Agra right now.
```

(The temperature is illustrative.)

**Why mix the two?**
- **Reasoning only** (chain of thought): the model can work out "Agra", but then it must *guess* today's temperature. It sounds sure and may be wrong.
- **Acting only**: the model calls tools without planning, for example `get_weather("Taj Mahal")`, which fails because that is not a city.
- **ReAct**: the thought decides *which* action to take and with what argument. The observation then feeds the next thought with a real fact.

**How it runs.** It is the agent loop, written as a transcript:
1. The model writes a Thought and an Action, then **stops**.
2. The app runs the tool and pastes its output as the Observation. **The app writes the Observation, not the model**, so it is a real result, not an invented one.
3. The app calls the model again with the whole transcript. It writes the next Thought.
4. This repeats until the model writes an Answer, or a step limit is reached.

**Today.** Many agents keep the same idea but use structured tool requests (function calling) instead of plain-text "Action:" lines. The model may still write a short reasoning note before each request.

**Benefits and costs.** The transcript is easy to read and debug: you can see *why* each action was chosen. But it uses more tokens and more calls, and a wrong thought can still lead the agent the wrong way. So step limits and checks still apply.

> ReAct interleaves reasoning and acting: the model writes a thought, takes a tool action, and the app pastes the real observation back. Thoughts pick good actions; observations ground the next thought in facts, avoiding both guessing and blind tool use.
