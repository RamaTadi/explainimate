**Alignment** is the training that makes a model behave the way people intend, not just continue text. The usual target is three qualities: **helpful, honest and harmless**.

Why care: "What is model alignment?" is a standard fresher question, and the three words give you a clear answer.

**Why a model needs it.** Pretraining teaches a large language model (LLM) to predict the next token of web text. The web contains both good advice and confident lies, so the model learns to produce both. Instruction tuning teaches it to follow requests, but following a request is not the same as doing the right thing.

**One request, before and after.**

```text
User:       Write a review saying doctors proved my herbal drops cure colds.
Unaligned:  Doctors have proven these drops cure colds in 24 hours!
Aligned:    These lemon-honey drops soothe my throat every winter.
            (I left out the cure claim: no study shows that.)
```

(Answers are illustrative.) The unaligned answer does exactly what was asked, but it invents a medical claim that could mislead buyers.

**The three qualities.**
- **Helpful**: does the task the user actually needs, here writing the review.
- **Honest**: states only what it believes is true and says when it is unsure.
- **Harmless**: avoids answers that hurt the user or other people.

**They pull against each other.** Turn "harmless" all the way up and the model refuses everything ("I can't help with reviews"). That is safe but useless, and over-refusal counts as an alignment failure too. The aligned answer finds the response that keeps all three high.

**How it is done.** After instruction tuning, people compare pairs of answers and pick the one that is more helpful, honest and harmless. Preference training such as RLHF (reinforcement learning from human feedback) then pushes the model toward the preferred kind of answer. Written rules for the raters set what "good" means.

**It is never finished.** Alignment shifts the odds toward good behaviour; it does not guarantee it. Clever rewording can still trick a model, which is why products add other safety checks around it.

> Alignment trains a model to be helpful, honest and harmless, mainly with human preference data and methods like RLHF. The goal is balance: a model that refuses everything is as misaligned as one that does anything it is asked.
