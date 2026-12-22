Before LLM apps, language models were judged with three classic automatic scores. Each one is cheap and repeatable, and each answers **one narrow question**.

Why care: interviewers often ask "what is perplexity?", "what does ROUGE measure?" and "why not trust benchmark scores?" in one breath. Seeing the three side by side makes the answers easy.

**1. Perplexity: how well does the model predict text?** Give the model held-out text, text it never saw in training. For each word, look at the probability it gave the word that really came next. Perplexity turns those probabilities into one number: lower means less surprised, so a better predictor. It needs **no answers at all**, just text.

**2. BLEU and ROUGE: how many words match a reference?** A person writes a **reference** answer. These scores count the words and short word sequences the model's output shares with it:

```text
reference: the cat sat on the mat
output:    the cat sat on a mat     → 5 of 6 words shared, ROUGE-1 0.83
```

They need a **reference answer** for every input.

**3. Public benchmarks: how often is it right on a shared test?** A **benchmark** is a fixed public set of questions with known answers, such as multiple-choice exams, maths problems or coding tasks. The score is the percentage answered correctly. It needs the **benchmark question set**.

**Each has a blind spot.**

- Perplexity rewards fluent, typical text. A confident false sentence can score well.
- BLEU and ROUGE compare surface words, not meaning, so a correct paraphrase scores low.
- Benchmarks test general skills, and their questions may have leaked into the training data, which inflates the score. This leak is called **contamination**.

**The shared limit.** None of them asks the question you care about: does this model answer *your* users' questions, from *your* documents, in *your* format, safely? A model can win all three and still be worse for your app.

**How to use them.** Treat them as quick signals: perplexity to track pretraining, overlap scores for translation-like tasks, benchmarks to shortlist models. Make the final decision with your own test set graded by code checks, human raters or a validated LLM judge.

> "Perplexity measures how well a model predicts held-out text, BLEU and ROUGE count word overlap with a reference, and benchmarks give accuracy on public questions. Each is narrow, and benchmarks can be contaminated, so I decide with my own task-specific test set."
