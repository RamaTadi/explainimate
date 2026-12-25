**AI, ML, deep learning and generative AI are four nested circles**: each one is a smaller part of the one around it.

Why care: interviewers ask for the difference to check that you can place a technology precisely, and to see whether you would reach for GenAI when a simpler model would do.

**AI (artificial intelligence)** is the widest circle: any technique that makes a computer do a task that seems to need intelligence. It includes programs whose rules a person wrote by hand, such as a chess program that follows coded rules and searches moves.

**ML (machine learning)** is the part of AI where the computer **learns its rules from data** instead of being told them. A spam filter trained on thousands of emails labelled spam or not spam is ML.

**DL (deep learning)** is the part of ML that uses **neural networks with many layers**. These networks learn useful features straight from raw data such as pixels or text. A photo tagger that looks at pixels and outputs `cat` is deep learning.

**Generative AI** is the part of deep learning whose models **create new content** instead of only predicting a label. A chat assistant that drafts an email is generative AI. Large language models live in this circle.

```text
chess program with hand-written rules   -> AI only
spam filter learned from labelled data  -> ML
photo tagger (deep network -> "cat")    -> deep learning
assistant that writes a new email       -> generative AI
```

**Reading the circles.**
- Inner implies outer: every GenAI system is also DL, ML and AI.
- Outer does not imply inner: the photo tagger is deep learning but not generative, because it outputs a label, not new content.
- The rings are about how a system works, not how impressive it looks.

**Rule of thumb.** Use the smallest circle that solves the problem. A churn prediction on a table of customer numbers usually needs plain ML, not a large generative model.

> "They are nested. AI is any technique for tasks that seem to need intelligence, even hand-written rules. ML learns the rules from data. Deep learning is ML with many-layer neural networks. Generative AI is deep learning that creates new content."
