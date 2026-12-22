A **public benchmark** is a fixed, published set of questions with known answers, used to compare models. The score is simply the percentage answered correctly, and models are ranked on a **leaderboard**.

Why care: benchmark scores are everywhere in model announcements. Interviewers ask why you should not trust them alone, and expect the word **contamination**.

**What a benchmark looks like.** Exam-style multiple-choice questions, maths word problems, or coding tasks checked by unit tests. Everyone runs the same questions, so scores are easy to compare.

**The problem: the exam leaks.** Because the benchmark is public, its questions, and often the answers, appear on web pages, forums and code sites. LLMs are trained on huge amounts of web text. So the test can end up inside the **training data**. That is **data contamination**: the model has already seen the test.

A contaminated model can **recall** answers instead of solving the problems, like a student who saw the exam paper beforehand. An illustrative pattern:

```text
                 public benchmark   fresh questions, same difficulty
model A              72%                71%
model C              91%                74%
```

Model C looked far ahead, but on newly written questions it is about level with A. The gap was memory, not skill.

**Other reasons to be careful.**

- **Teaching to the test.** Once a benchmark is popular, builders tune their models toward it, so the score stops reflecting general ability.
- **Not your task.** A benchmark measures general skills. It says nothing about your documents, your answer format or your users.
- **Small gaps can be noise.** A one-point lead may vanish if the prompt wording changes.

**How to guard against it.**

- Prefer results on **fresh or private** questions written after the model's training data was collected.
- Test **rephrased** versions of the questions: a model that truly solves them keeps its score.
- Where you control training, search the training data for overlap with the test set.
- Most important: shortlist with benchmarks, then decide with **your own test set** built from your real use case.

> "A benchmark is a fixed public question set scored as accuracy. Scores can be inflated by contamination, when test questions leak into training data, and by tuning to the test, and they don't measure my task. I check on fresh or private questions and my own test set."
