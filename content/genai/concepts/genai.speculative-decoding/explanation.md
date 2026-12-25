**Speculative decoding** lets a small, fast model guess the next few tokens and the big model check all the guesses at once.

Why care: "Why is speculative decoding faster, yet identical in output?" is a common senior serving question.

**Why checking is cheap.** In decode, the big model makes one token per forward pass, and each pass is dominated by reading all its weights from memory. Checking several known tokens works like prefill: they run in parallel, so one pass over 4 tokens takes about as long as one pass over 1.

**The loop**, with the text "The cat sat on the":

1. **Draft.** A small **draft model** (same vocabulary, much faster) guesses 4 tokens, one after another: "mat", ".", "It", "was".
2. **Verify.** The big model runs **one** pass over the text plus the 4 guesses. At each position it computes the token it would have picked itself: "mat", ".", "It", "is".
3. **Accept.** Keep guesses from the left while they match: "mat", ".", "It". At the first mismatch, throw away the guess ("was") and use the big model's own token ("is").

```text
draft guesses:   mat   .   It   was
big model picks: mat   .   It   is
kept:            mat   .   It   is      -> 4 tokens, 1 big-model pass
```

**Why the output is identical.** Every kept token is exactly the token the big model would have produced on its own. The draft only decides how many tokens get checked per pass. With random sampling instead of always picking the top token, an accept-or-reject rule keeps the big model's probabilities exactly the same.

**Best and worst case.**

- Worst: the first guess is wrong. You still get 1 token, the big model's own, plus some wasted draft work.
- Best: all 4 guesses match. You get 5 tokens: the 4 guesses plus the big model's next token from the same pass.

**When it helps.** The speed-up depends on the **acceptance rate**, how often the draft agrees. Predictable text, like code, does well. It mainly cuts latency when the GPU has spare compute, such as with small batches; under heavy batching, the extra work competes with other requests.

> A small draft model proposes several tokens; the big model verifies them all in one forward pass and keeps the matching prefix plus its own token at the first mismatch. Output is unchanged, but each expensive pass yields several tokens.
