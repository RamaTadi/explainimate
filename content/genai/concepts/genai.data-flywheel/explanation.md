A **data flywheel** is the loop that makes a deployed LLM app better from its own use: people use it, their feedback is collected and cleaned, and it feeds the next version.

Why care: "How do you improve a deployed app from feedback?" and "What can go wrong with feedback data?" are senior questions. The second half matters as much as the first.

**The loop.**

1. **Use.** Every request is already logged as a trace: input, output, retrieved documents, model and prompt version.
2. **Feedback.** *Explicit* signals: thumbs up or down, a rating. *Implicit* signals: the user **edits** the answer, retries, copies it, or gives up. An edit is gold: it is a better answer written by the user.
3. **Review and label.** People (sometimes helped by an LLM judge whose labels they spot-check) read the flagged cases, decide what was really wrong, and group failures: bad retrieval, wrong format, made-up fact.
4. **Feed two places.**
   - **Eval set**: each confirmed failure becomes a test case with a good answer, so the next version is checked against it and the bug cannot quietly return.
   - **Improvement data**: corrected answers become few-shot examples, prompt fixes or fine-tuning data.
   Keep the two **separate**: testing on examples you trained on makes scores look better than they are.
5. **Ship** the better version, measure it on the eval set, and the loop turns again.

**What goes wrong.**
- **Selection bias**: few people click thumbs, and they are mostly the unhappy ones. Feedback is not a random sample of traffic.
- **Thumbs up is not "correct"**: users reward confident, friendly or flattering answers. Check facts in review.
- **Noisy labels**: a thumbs-down may be about slowness, not the answer.
- **Self-reinforcing errors**: training on answers users merely accepted can bake the model's mistakes in.
- **Privacy and consent**: user data needs permission and redaction before it is used for training.

So a falling thumbs-down rate alone proves little. Confirm improvement on the eval set.

> A data flywheel logs real use and feedback, reviews and labels it, turns failures into eval cases and corrections into prompt or training data, then ships and re-measures. Feedback is biased and noisy, so review it, keep eval and training data separate, and respect privacy.
