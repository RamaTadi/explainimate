**Correlation** means two quantities tend to move together: when one is high, the other is usually high (or usually low). **Causation** means changing one actually makes the other change. Correlation alone never proves causation.

Why care: ML models are built entirely from correlations in data. Interviewers ask this to see whether you can tell "predicts well" apart from "pulling this lever will change the outcome".

**The classic example.** Month by month, ice-cream sales and drownings rise and fall together. Does ice cream cause drowning? Banning it would not save anyone. Both are driven by a third thing: **hot weather**. In summer people buy ice cream and people swim. A hidden factor that drives both is called a **confounder** (a common cause).

**Three ways to get correlation without causation.**

- **A hidden common cause**: hot weather behind ice cream and drownings.
- **Reversed direction**: towns with more firefighters at a fire see more damage. Big fires cause both; firefighters do not cause damage.
- **Coincidence**: with enough columns, some will line up by pure chance.

**What it means for ML.**

- A model using ice-cream sales to predict drownings can predict quite well, as long as the pattern holds. Prediction only needs the correlation to stay stable.
- But the model cannot tell you what to change. A feature the model relies on heavily is **not** proof that changing it changes the outcome.
- If the hidden cause shifts, the shortcut breaks: an indoor ice-cream festival in winter would make the model predict drownings that never come.

**How to show causation.** Change one thing on purpose and compare. In a **randomized experiment**, people are assigned to groups by chance, so hidden factors are spread evenly and only the change differs. Online this is called an A/B test. Without an experiment, say "associated with", not "causes".

> Correlation means two things move together; causation means changing one changes the other. A hidden common cause, reversed direction or chance can create correlation without causation. Models learn correlations, so they can predict well but cannot tell you which lever to pull; an experiment can.
