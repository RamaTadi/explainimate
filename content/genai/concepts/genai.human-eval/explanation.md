**Human evaluation** means people read model outputs and grade them. It is the most trusted way to judge open-ended quality, and also the slowest and most expensive.

Why care: "when do you need human evaluation?" and "how do you know your raters agree?" are common interview questions about LLM quality.

**When you need it.** When no code check or reference answer can decide quality: is this summary faithful, is this reply helpful and polite, is this answer safe? Also when the stakes are high, and to check that cheaper automatic scores or an LLM judge agree with people.

**How to set it up.**

- **A rubric**: a short written list of what to judge, with a clear definition and an example for each score, such as "correct: every fact matches the source".
- **Pairwise comparison**: show two answers to the same question and ask "which is better?". People are more consistent at comparing than at giving a 1-to-5 score.
- **Blind and shuffled**: raters don't know which model wrote which answer, and left/right order is random, so nobody favours a brand or a position.
- **Several raters on the same items**, so you can measure how much they agree.

**Measuring agreement.** Two raters judge the same 10 pairs:

```text
rater 1:  A A B A B A A A B A
rater 2:  A A B B B A A B B A
          agree on 8 of 10 = 0.80
```

But some agreement happens by luck. Rater 1 picks A 70% of the time and rater 2 50%, so two raters guessing that way would match half the time: 0.7 × 0.5 + 0.3 × 0.5 = 0.50.

**Cohen's kappa** removes that chance part:

```text
kappa = (observed − chance) / (1 − chance)
      = (0.80 − 0.50) / (1 − 0.50) = 0.60
```

Kappa 1 means perfect agreement; 0 means no better than chance.

**When agreement is low**, the rubric is usually unclear or the task is subjective. Look at the items they disagree on, sharpen the definitions, add examples and grade again. Never trust scores from raters who don't agree with each other.

**Cost.** People are slow and expensive, so grade a representative sample of real inputs, and use those human grades to check cheaper graders.

> "I use human evaluation for open-ended quality: a clear rubric, blind pairwise comparisons, several raters per item. I measure agreement with Cohen's kappa, which removes chance agreement, and fix the rubric if it's low."
