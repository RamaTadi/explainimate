**Instruction tuning**, also called **supervised fine-tuning (SFT)**, is the training stage that turns a base model, which only continues text, into a model that answers requests.

Why care: "What is the difference between a base model and an instruction-tuned model?" is a standard fresher question.

**The problem.** After pretraining, a **base model** has absorbed a lot of language and facts, but its only skill is predicting what text comes next. Give it a request and it treats it as the start of a document (illustrative output):

```text
You:        Translate to French: Good morning
Base model: Translate to French: Good night. Translate to
            French: Thank you. Exercise 4: ...
```

**The fix: examples of good behaviour.** People write pairs of an instruction and a good response:

```text
instruction                          response
Translate to French: Good morning    Bonjour
Give a synonym for "happy"           Joyful
Is 7 a prime number?                 Yes, 7 is prime.
```

A few thousand to a few hundred thousand pairs is typical: tiny compared with pretraining, but carefully written and varied.

**How training works.** Each pair is written as one text, with markers that say who is speaking (a **chat template**), and an end marker after the response. The training task is the same as in pretraining: predict the next token, measure the loss, and let backpropagation and gradient descent nudge the weights. One difference is common: the loss usually counts only the **response** tokens. The prompt is given, so the model is graded only on writing the answer, including the end marker that tells it when to stop.

**The result.**

```text
Tuned model: Bonjour
```

From thousands of examples the model learns a general habit: treat the input as a request, answer it in the expected format, then stop.

**What it does and does not teach.** Instruction tuning shapes **behaviour**: following requests, format, tone and length. It does not reliably add **new facts**; knowledge comes from pretraining. If an application needs facts the model lacks, retrieving them at question time usually works better than fine-tuning them in.

> Instruction tuning, or supervised fine-tuning, continues next-token training on instruction–response pairs, usually computing the loss only on the response. It turns a base model that just continues text into one that answers requests. It changes behaviour and format, not knowledge.
