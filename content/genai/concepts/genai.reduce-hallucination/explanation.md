You reduce hallucination mostly by **not letting the model answer from memory**: give it the facts, give it permission to say "I don't know", and check what it says.

Why care: "How do you reduce hallucinations?" follows "What is hallucination?" in almost every GenAI interview. A follow-up often tests whether you think lower temperature fixes it.

**The example** (illustrative). A support bot is asked: "How many days do Pro customers have to request a refund?"

- **No sources:** "Pro customers can request a refund within 30 days." Fluent, confident, and wrong. The real policy says 14 days.
- **Grounded:** the prompt includes the policy passage "Pro plan: refunds within 14 days of purchase" plus an instruction: "Answer only from the sources. If they don't say, answer *I don't know*." Now the reply is "14 days [1]".

Asked about phone support, which the sources never mention, the grounded bot says "I don't know" instead of inventing a feature.

**The main techniques.**
1. **Ground it.** **Grounding** means putting trusted information in the prompt and telling the model to answer only from it. A search step usually finds the right passages first.
2. **Give it a way out.** Without explicit permission to say "I don't know", a model tends to guess.
3. **Ask for citations** such as [1] after each claim, then check that each one is real and supports the claim.
4. **Use tools** for exact facts and maths: a database lookup, a search, a calculator.
5. **Check outputs** before they reach users, with human review where mistakes are costly.

**Does temperature 0 fix it?** No. Temperature only controls how random the token choice is. If the model does not know the refund period, temperature 0 just gives the **same wrong guess every time**. Low temperature helps consistency, not truth.

**The limit.** These steps cut hallucination a lot, but none removes it completely, so high-stakes answers still need verification.

> Ground the model: put trusted sources in the prompt, tell it to answer only from them and say "I don't know" otherwise, ask for citations, use tools, and verify outputs. Lower temperature makes guesses consistent, not correct.
