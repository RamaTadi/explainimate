**Generative AI** is AI that creates new content (text, images, audio or code) that looks like the examples it learned from.

Why care: "What is generative AI?" opens almost every GenAI interview, and the follow-up is usually "how is it different from the machine learning you already know?"

**The traditional way: pick an answer.** A classic model, called a **classifier**, looks at an input and picks one answer from a fixed list. Show it a photo and it says `cat`, `dog` or `bird`. Show it an email and it says `spam` or `not spam`. The output is a judgment about the input, never something new.

**The generative way: make something.** A generative model takes an input, often a short instruction called a **prompt**, and produces content that did not exist before:

```text
classifier:  photo of a cat        -> "cat"
generative:  "a cat wearing a hat" -> a brand-new image
generative:  "reply politely: no"  -> a new three-line email
```

**How it can create.** A generative model is trained on a huge set of examples, such as billions of sentences or millions of images. It learns the patterns in them: which words follow which, what cats look like, how emails are shaped. To create, it produces a new sample that fits those patterns. It is not copying one stored example; it is building a fresh output piece by piece.

**Consequences.**
- The same prompt can give a different output each time, because the model samples from many plausible options.
- The output can be fluent and convincing yet wrong, because "fits the patterns" is not the same as "is true". Generated content needs checking.

**Where you meet it.** Chat assistants and coding assistants generate text and code; image tools generate pictures; others generate speech or music. The rest of this domain focuses on the text kind, large language models.

> "Generative AI creates new content, such as text, images or code, by learning patterns from many examples and producing a fresh sample that fits them. A traditional classifier only picks a label from a fixed list; a generative model's output is new content."
