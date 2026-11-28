# Generative AI / LLMs — curated concept priorities (`genai.`)

Research date: 2026-11-28. `content/genai/` is currently empty, so none of the IDs below collide with `content/ids.json`.

## Review (2026-11-28, audience: 20–50 LPA)

- **Audience fit:** Indian SDE-2/senior engineers on the applied AI-engineer track. Tier 1 re-weighted toward RAG, evals, agents, prompting, fine-tune-vs-RAG and structured output. Hand-coded attention maths (SDPA, causal mask, MHA, KV cache) stays in Tier 1. Heavy inference internals stay in Tier 2/3.
- **Tier 1 is now 25** (the old header said 24 but the list had 26 in CONCEPT_PRIORITIES.md). Order: transformer core, training/adaptation, applied (prompting, RAG, evals, agents, security).
- **Demoted Tier 1 → 2:** `scaling-laws`, `dpo`, `token-embeddings-and-unembedding`, `gqa-mqa`, `prefill-vs-decode` (reasons on each entry).
- **Promoted Tier 2 → 1:** `in-context-learning-and-prompting`, `structured-output`, `catastrophic-forgetting-and-finetune-decisions` (RAG vs fine-tune vs prompt), `chunking-strategies`.
- **Tier 3 / Skip:** unchanged; `multi-head-latent-attention`, `kv-cache-compression`, `late-interaction-colbert`, `constitutional-ai-rlaif` confirmed Tier 3 (research-level). Tier 2 `contrastive-embedding-training`, `distributed-training-parallelism`, `reasoning-models-and-test-time-compute` confirmed Tier 2 but flagged low-priority for this audience (author last).
- **Flagships unchanged.** `genai.gqa-mqa` content becomes a chapter of the kv-cache lesson or a Short.
- **Corrections:** transformer-block misconception wording (modern LLMs are pre-LN, not post-LN) fixed. Numbers re-derived and confirmed (see facts).
- **Facts check** (this file had no dedicated list; verdicts on its dated/numeric claims):
  - Llama-2-7B KV ≈0.5 MB/token (2·32·32·128·2 B = 524,288): **Verified**. Llama-3-8B ≈128 KB/token (8 KV heads): **Verified**.
  - Q2 seed 70B-class: 2·80·8·128·2 B = 327,680 B ≈ 320 KB/token; ≈10.5 GB at 32k; ≈168 GB at batch 16: **Verified** (arithmetic).
  - Chinchilla ~20 tokens/param, C ≈ 6ND, Hoffmann 2022: **Verified**. Llama 3 8B ~15T tokens: **Verified**.
  - Mixtral 8x7B ~47B total / ~13B active, top-2 of 8: **Verified**. DeepSeek-V3 671B / ~37B active, Dec 2024: **Verified**.
  - o1 Sep 2024, DeepSeek-R1 Jan 2025, GRPO from DeepSeekMath 2024: **Verified**.
  - Mixed-precision Adam 16 bytes/param; LoRA formula (α/r)BA with B=0 init; RRF k≈60; 4d² attention params, ~12·L·d² block params, FFN ≈2/3: **Verified**.
  - Orca 2022, vLLM/PagedAttention 2023, DPO 2023, Schaeffer 2023, Lost in the Middle 2023: **Verified**.
  - QLoRA 5–10 GB for 7B and the 112 GB full fine-tune figure: **Corrected: treat as rough; ~112 GB is weights+grads+Adam only, activations extra; QLoRA depends on seq length/batch.** State as order-of-magnitude.
  - "Small models degrade more at 4-bit (2024 arXiv study)", "tuned PPO can beat DPO (Xu et al. 2024)": **Unverified (beyond confident knowledge — check primary docs)**.
  - HNSW "default in pgvector/Qdrant/Weaviate/Lucene as of 2026": **Unverified (check primary docs)**; pgvector offers both HNSW and IVFFlat.
  - "<~100k vectors brute force is fine": rule of thumb only, not a fact.
  - TechInterview/Blind claims about specific labs' loops: anecdotal, **Unverified**.


## 1. Summary

- Interviews now run on **two tracks** (source-backed: Blind thread on OpenAI/Anthropic/Databricks loops; techinterview.org 2026 guide; DataCamp/KDnuggets).
  - **Research / ML-engineer track:** hand-code multi-head attention (no `nn.MultiheadAttention`), often with a KV cache and GQA in the same hour (reported for Anthropic). Then inference maths: KV-cache sizing, prefill vs decode, memory-bound decoding.
  - **Applied AI-engineer track:** usually 4–5 rounds built around "design a RAG/chat/agent system", a take-home RAG/agent build, and a **project deep-dive on evals**. Evals are repeatedly called "the round people flunk".
- The set of concepts that keeps recurring across every GitHub question bank and book TOC is stable: tokenization, attention/transformer internals, decoding, KV cache, quantization, LoRA, RLHF/DPO, RAG (chunking → hybrid retrieval → reranking → ANN index), evals/hallucination, agents/tool use, serving (batching, paged attention, speculative decoding). Sources: Chip Huyen's *AI Engineering* TOC, amitshekhariitbhu (~630 questions), KalyanKS (~115), llmgenai (~100+).
- **Ordering is partly judgment.** Membership in Tier 1 is source-backed (each topic appears across ≥3 independent banks/guides). The order within a tier is expert judgment, weighted by how often candidates get burned.
- **Avoid:** framework APIs, vendor comparisons, leaderboard numbers and model-release trivia. They go stale in months and interviewers explicitly probe fundamentals behind them ("can you solve this without an LLM or a vector DB?").
- **Animation-heavy wins:** attention, causal mask, KV cache, RoPE, BPE, HNSW, paged attention, speculative decoding, continuous batching, LoRA, MoE routing.
- **Better as text + questions:** evals, hallucination, prompt injection, scaling laws (chart-driven), DPO maths (equation walkthrough, light animation).
- **Caveat:** Reddit, Hacker News, Blind full text, eugeneyan.com and Lilian Weng's blog were blocked from this sandbox. Their signal comes from search snippets or from expert knowledge (marked below).

Legend: **[SB]** = source-backed signal, **[J]** = judgment. **Anim** rating: ★★★ = strongly animation-worthy, ★★ = good, ★ = text/question better.

---

## 2. Tier 1 — Must-have (25)

### genai.tokenization-bpe — Tokenization & Byte-Pair Encoding
- **Why:** [SB] It appears in every question bank (subword vs word-level, vocab trade-offs, OOV, "what is a token"). Karpathy's "Let's build the GPT Tokenizer" frames tokenization as the root of much LLM weirdness: arithmetic, spelling, glitch tokens like "SolidGoldMagikarp", non-English cost. It is also the basis of cost estimation (per-token pricing).
- **Probes:** How BPE training works (count pairs → merge most frequent → repeat to target vocab). Byte-level BPE and why there's no OOV. The regex pre-split (GPT-2/4 style) so merges don't cross word/number boundaries. Vocab-size trade-off (embedding/softmax params vs sequence length). Why LLMs fail "count the r's in strawberry". Special tokens / chat templates.
- **Misconceptions:**
  - "Token = word". It is roughly 0.75 English words per token as a rule of thumb, and much worse for many languages and for code whitespace in older tokenizers.
  - "BPE encodes by greedy longest match". It actually applies the learned merges in rank order.
  - "Tokenizer is learned with the model". It is trained separately, beforehand.
- **Anim ★★★:**
  - A corpus of characters/bytes with the pair-count table updating.
  - The top pair merging into a new token, vocabulary growing, and sequence length shrinking.
  - Then encoding a new string by replaying merges.
  - Final chapter: the same sentence tokenized in English vs another language vs digits (token count bars).
- **Prereqs:** none.
- **Review:** [judgment → confirmed] kept in Tier 1.

### genai.scaled-dot-product-attention — Self-attention (Q, K, V, softmax(QKᵀ/√d)V)
- **Why:** [SB] It is the #1 recurring topic. It is the from-scratch coding exercise in lab loops (Blind; techinterview; Towards AI 2026 refresher: "single-head attention with numerically stable softmax").
- **Probes:**
  - Why divide by √d_k: dot-product variance grows with d_k and the softmax saturates, so gradients vanish.
  - Complexity O(n²·d) in time and O(n²) memory for scores.
  - Why separate Q/K/V projections.
  - The numerically stable softmax (subtract the max).
  - Self- vs cross-attention.
  - Shapes at every step.
- **Misconceptions:**
  - "Attention weights = explanation/importance". They are only weakly faithful.
  - "√d is for normalisation of length".
  - "Attention is O(n) with the KV cache". Per new token it is O(n), but the full sequence is still O(n²).
- **Anim ★★★:**
  - Tokens → Q, K, V projections.
  - QKᵀ score matrix filling cell by cell, scaling, row-wise softmax turning into a heat map.
  - Each output row as a weighted blend of V rows.
  - A side panel shows what happens without √d: the softmax becomes one-hot.
- **Prereqs:** genai.token-embeddings-and-unembedding.
- **Review:** [judgment → confirmed] kept in Tier 1.

### genai.causal-mask-and-autoregression — Causal masking & autoregressive generation
- **Why:** [SB] "Masking", "autoregressive generation" and "decoder-only" appear in KalyanKS and the llmgenai banks. [J] It is a common hidden failure in from-scratch coding (mask applied after softmax, wrong fill value).
- **Probes:**
  - Why mask with −∞ before the softmax.
  - Teacher forcing: one forward pass trains on all n positions in parallel.
  - Training parallelism vs serial inference.
  - Padding mask vs causal mask.
  - Left- vs right-padding for batched generation.
- **Misconceptions:**
  - "The model predicts one token per training forward pass".
  - "Masking zeros the weights after the softmax". Rows would then not sum to 1.
- **Anim ★★★:** the upper triangle of the score matrix greys out to −∞, and the softmax re-normalises each row. Then a split screen: training (all rows at once) vs generation (one row appended per step, output token fed back as input).
- **Prereqs:** genai.scaled-dot-product-attention.
- **Review:** [judgment → confirmed] kept in Tier 1.

### genai.multi-head-attention — Multi-head attention
- **Why:** [SB] Explicitly "table stakes" to hand-code in lab loops (Blind). It is in every bank.
- **Probes:**
  - Reshape d_model → (h, d_head), compute per-head attention, concat, output projection W_O.
  - Why multiple heads: different subspaces/relations at roughly the same FLOPs as one wide head.
  - Parameter count: 4·d² per layer for Q, K, V and O.
- **Misconceptions:**
  - "More heads = more compute".
  - "Each head has a clean, human-interpretable role".
- **Anim ★★★:** a d_model vector splits into colored head slices, each head draws its own attention heat map in parallel, the results concat back and pass through W_O.
- **Prereqs:** genai.scaled-dot-product-attention.
- **Review:** [judgment → confirmed] kept in Tier 1.

### genai.transformer-block — The decoder transformer block
- **Why:** [SB] Banks cover residuals, layer norm, the FFN, and encoder vs decoder. [J] Interviewers ask "walk me through one forward pass of a modern LLM layer".
- **Probes:**
  - Pre-LN vs post-LN: pre-LN gives stable deep training.
  - RMSNorm.
  - The residual stream as a "bus".
  - FFN/SwiGLU with ~4× (or 8/3× for SwiGLU) expansion. The FFN holds ~2/3 of the layer's params.
  - Parameter count ≈ 12·L·d² for vanilla blocks.
  - Where dropout went: mostly gone in LLM pretraining (state as common practice, not universal).
- **Misconceptions:**
  - "Attention holds most parameters". The FFN does.
  - "Modern LLMs put LayerNorm after the residual (post-LN)". Most use pre-LN/RMSNorm inside the residual branch.
  - "Encoder-decoder is what GPT uses".
- **Anim ★★:** a vertical residual stream with attention and FFN branches reading from it and adding back. A parameter-count pie chart builds up. A toggle compares post-LN vs pre-LN gradient flow.
- **Prereqs:** genai.multi-head-attention.
- **Review:** [judgment → confirmed] kept in Tier 1.

### genai.positional-encoding-rope — Positional encodings & RoPE
- **Why:** [SB] "Positional embeddings" is Q1 in KalyanKS. RoPE ↔ cache interaction is cited as a follow-up in prep sources. [J] RoPE is the de-facto standard in open models (Llama, Qwen, Mistral and DeepSeek families, as of 2026).
- **Probes:**
  - Why attention is permutation-equivariant without positions.
  - Sinusoidal vs learned absolute vs RoPE vs ALiBi.
  - RoPE rotates each 2-D pair of Q/K dims by angle m·θᵢ with θᵢ = base^(−2i/d). So q_m·k_n depends only on (m−n).
  - RoPE is applied to Q and K but not V.
  - Cached keys are stored already-rotated.
- **Misconceptions:** "RoPE extrapolates to any length for free". Some prep sites claim this. It does not: quality degrades past the training length without position interpolation, NTK-aware scaling or YaRN. Put this in step `notes`.
- **Anim ★★★:**
  - Pairs of dimensions drawn as 2-D arrows (clock hands) rotating at different frequencies per pair.
  - Two tokens at positions m and n: shift both by +k and show their relative angle (and dot product) unchanged.
  - Low- vs high-frequency pairs.
- **Prereqs:** genai.scaled-dot-product-attention.
- **Review:** [judgment → confirmed] kept in Tier 1.

### genai.next-token-pretraining — Pretraining objective: next-token prediction, cross-entropy & perplexity
- **Why:** [SB] Pretraining objectives, causal vs masked LM and cross-entropy all appear in the banks. Chip Huyen ch. 3 covers entropy, cross-entropy, bits-per-byte and perplexity.
- **Probes:**
  - Loss = mean −log p(correct token).
  - Perplexity = exp(cross-entropy).
  - Why perplexity isn't comparable across tokenizers (hence bits-per-byte).
  - Causal LM (GPT) vs masked LM (BERT) vs span corruption (T5).
  - Data mix/dedup (light).
- **Misconceptions:**
  - "Lower perplexity always = better downstream/chat quality".
  - "Pretraining teaches instruction following".
- **Anim ★★:** a sentence slides through. At each position the predicted distribution is shown, the true token is highlighted, and the −log p bar is drawn. Bars average into the loss, and an exp() turns the loss into perplexity.
- **Prereqs:** genai.causal-mask-and-autoregression.
- **Review:** [judgment → confirmed] kept in Tier 1.

### genai.decoding-and-sampling — Decoding: greedy, beam, temperature, top-k, top-p
- **Why:** [SB] Covered at length in every bank (greedy, beam width, temperature, deterministic vs stochastic, stop sequences). Chip Huyen ch. 2 "Sampling".
- **Probes:**
  - Temperature divides the logits before the softmax. T→0 = greedy, and T=0 is not "deterministic" on real servers (batching/numerics).
  - Top-k vs nucleus top-p (smallest set with cumulative prob ≥ p) and why top-p adapts to entropy.
  - Beam search for translation vs open-ended generation (repetition, blandness).
  - Repetition penalties, min-p (newer).
  - Logprobs for confidence.
- **Misconceptions:**
  - "Temperature 0 guarantees identical outputs".
  - "Beam search is best for chat".
  - "top-p=1 with temp=1 is greedy".
- **Anim ★★★:** a logit bar chart. The temperature slider sharpens/flattens the softmax. The top-k cut-off line and a top-p cumulative-sum fill re-select the candidate set as the distribution changes shape. A beam-search tree expands and prunes.
- **Prereqs:** genai.token-embeddings-and-unembedding.
- **Review:** [judgment → confirmed] kept in Tier 1.

### genai.kv-cache — KV cache
- **Why:** [SB] It is the most-cited inference question: an OpenAI onsite question per a PracHub listing, "how to calculate size of KV cache" (SimranAnand1 repo), amitshekhar, KalyanKS.
- **Probes:**
  - Why only K and V are cached, not Q.
  - Size = 2 × layers × kv_heads × d_head × seq_len × batch × bytes.
  - Worked example: Llama-2-7B (32 L, 32 heads, d_head 128, fp16) is ≈0.5 MB/token, so ≈2 GB at 4k tokens per sequence. Llama-3-8B with 8 KV heads (GQA) is ≈128 KB/token.
  - Why the KV cache, not weights, caps batch size at long context.
  - Mitigations: GQA/MQA, quantized KV, paged allocation, eviction/sliding window.
- **Misconceptions:**
  - "KV cache reduces FLOPs of attention to O(1)".
  - "Cache Q too".
  - "KV cache is a training-time trick".
- **Anim ★★★:** generation step by step. Without the cache, the whole K/V matrix is recomputed each step (redundant cells flash). With the cache, one new K column and one new V column append per token while a memory gauge grows linearly. A final chapter multiplies by batch and layers to show GPU memory filling.
- **Prereqs:** genai.causal-mask-and-autoregression, genai.multi-head-attention.
- **Review:** [judgment → confirmed] kept in Tier 1.

### genai.quantization — Quantization for LLMs
- **Why:** [SB] Banks cover quantization, "why quantization preserves accuracy", FP8 and low-precision. r/LocalLLaMA-style GGUF/GPTQ/AWQ comparisons are ubiquitous.
- **Probes:**
  - Scale/zero-point and per-tensor vs per-channel vs per-group (e.g. 128) quantization.
  - Weight-only (GPTQ, AWQ) vs weight+activation (SmoothQuant W8A8, FP8).
  - Outlier features (LLM.int8()).
  - Why weight-only 4-bit speeds up decode: it is memory-bound.
  - PTQ vs QAT.
  - Calibration data.
  - KV-cache quantization.
  - Small models degrade more at 4-bit (2024 arXiv study).
- **Misconceptions:**
  - "INT4 is 4× faster everywhere". It is not in compute-bound prefill, or without kernels.
  - "Perplexity delta tells the whole story".
  - "Quantization = pruning".
- **Anim ★★★:** a histogram of FP16 weights snapping onto a grid of 16 levels (int4). An outlier stretches the scale and crushes resolution for everyone else, then per-group scales fix it. A memory bar shows 16 → 8 → 4 bits.
- **Prereqs:** genai.prefill-vs-decode (for the speed rationale).
- **Review:** [judgment → confirmed] kept in Tier 1.

### genai.sft-instruction-tuning — Post-training I: supervised fine-tuning / instruction tuning
- **Why:** [SB] Banks cover development phases, instruction vs alignment tuning, catastrophic forgetting and when to fine-tune. Chip Huyen ch. 2 "Post-training" and ch. 7.
- **Probes:**
  - Base → SFT → preference tuning pipeline.
  - Chat templates.
  - Loss masking on prompt tokens (only the response contributes).
  - Data quality > quantity.
  - Catastrophic forgetting.
  - **When NOT to fine-tune:** knowledge that changes → RAG; format/style → maybe prompt first.
- **Misconceptions:**
  - "Fine-tuning is the way to add new facts".
  - "SFT loss is computed on the whole sequence by default". This depends on the setup and should be stated.
- **Anim ★★:** the same prompt into a base model (continues the text rambling) vs the SFT model (answers). A token strip shows which positions are loss-masked.
- **Prereqs:** genai.next-token-pretraining.
- **Review:** [judgment → confirmed] kept in Tier 1.

### genai.lora-qlora — LoRA & QLoRA (parameter-efficient fine-tuning)
- **Why:** [SB] Appears in every bank (LoRA, QLoRA, PEFT categories, hyperparameters, consumer hardware). Chip Huyen ch. 7 "Memory math".
- **Probes:**
  - Formula: W = W₀ + (α/r)·B·A with B∈ℝ^{d×r}, A∈ℝ^{r×k}. B is initialised to 0 so training starts at W₀.
  - Param savings: r(d+k) vs d·k.
  - Which modules to target.
  - Mergeable at inference, so there is no added latency.
  - QLoRA = frozen 4-bit NF4 base + double quantization + paged optimizers, with LoRA adapters trained in bf16.
  - Rough memory to fine-tune 7B: full fine-tuning ~16 bytes/param ≈ 112 GB+ vs QLoRA ≈ 5–10 GB.
- **Misconceptions:**
  - "LoRA quantizes the model".
  - "Higher r always better".
  - "QLoRA trains in 4-bit". Gradients flow through dequantized weights into bf16 adapters.
- **Anim ★★★:** a big frozen weight matrix (greyed). A thin A and B pair appears beside it, and their product B·A materialises as a low-rank "delta" overlay. A counter compares trainable params. Chapter 2: the base matrix squashes to 4-bit blocks (QLoRA).
- **Prereqs:** genai.sft-instruction-tuning, genai.quantization (for QLoRA chapter).
- **Review:** [judgment → confirmed] kept in Tier 1.

### genai.rlhf — RLHF: reward models, PPO & the KL penalty
- **Why:** [SB] Banks cover RLHF, reward hacking and preference alignment. Chip Huyen ch. 2 "Preference finetuning".
- **Probes:**
  - Pipeline: collect pairwise preferences, then train a reward model (Bradley–Terry loss), then optimise the policy with PPO on max E[r] − β·KL(π‖π_ref).
  - Why the KL term: it prevents reward hacking and drift.
  - Why 4 models in memory (policy, reference, reward, value).
  - Reward hacking examples (length, sycophancy).
- **Misconceptions:**
  - "RLHF adds knowledge".
  - "Reward model = human judgment". It is a proxy that gets exploited.
  - "KL keeps outputs identical".
- **Anim ★★:** a pipeline storyboard (human picks A>B → reward model scores → policy update). Then a 2-D "policy space" where an unconstrained policy runs off to a reward-hacking corner, while with KL it stays tethered to the reference.
- **Prereqs:** genai.sft-instruction-tuning.
- **Review:** [judgment → confirmed] kept in Tier 1.

### genai.in-context-learning-and-prompting — In-context learning, few-shot & chain-of-thought
- **Why:** [SB] Every bank (zero/few-shot, example selection, CoT, self-consistency, system vs user prompt). Chip Huyen ch. 5.
- **Probes:**
  - Why few-shot works without weight updates.
  - Example order/selection sensitivity.
  - CoT spends tokens = compute.
  - Self-consistency (sample many, majority vote).
  - The system prompt is just tokens with a trained priority.
  - Prompt versioning and evals.
- **Misconceptions:**
  - "CoT text faithfully reflects the model's reasoning".
  - "Prompt tricks transfer across models".
- **Anim ★:** mostly text. A light animation shows self-consistency voting.
- **Prereqs:** genai.decoding-and-sampling.
- **Review:** [judgment → revised: Tier 2→1] prompting/few-shot/CoT is asked in nearly every applied screen at this level; keep Standard, conceptual (no tip lists).

### genai.catastrophic-forgetting-and-finetune-decisions — When to fine-tune vs RAG vs prompt
- **Why:** [SB] Asked from three angles in KalyanKS (Q97–Q99). Chip Huyen ch. 7 "When to finetune / finetuning and RAG". The DataTalks rule: retrieval for changing knowledge.
- **Probes:**
  - Decision framework: form/behaviour → fine-tune; facts/freshness → RAG; try prompting first.
  - Data needs.
  - Forgetting and its mitigations (LoRA, replay, low LR).
  - Total cost of ownership.
- **Misconceptions:** "Fine-tune on docs so the model knows them".
- **Anim ★:** a decision tree as text plus scenario questions. Strong question material.
- **Prereqs:** genai.sft-instruction-tuning, genai.rag-pipeline.
- **Review:** [judgment → revised: Tier 2→1] "RAG vs fine-tune vs prompt" is among the most common applied questions. Question-led, with a decision flow animation.

### genai.structured-output — Structured output & constrained decoding
- **Why:** [SB] "Structured (JSON) output" appears in KalyanKS. Chip Huyen ch. 2 "Structured outputs". [J] It is a constant production concern for tool calling.
- **Probes:**
  - Prompting vs JSON mode vs grammar/FSM-constrained decoding, which masks invalid tokens' logits at each step.
  - Tokenization complications.
  - A schema-valid answer can still be wrong.
  - Retries/validators.
  - Impact on quality.
- **Misconceptions:**
  - "JSON mode guarantees schema conformance". It depends on the implementation.
  - "Constraints are free".
- **Anim ★★★:** a logit bar chart where, at each step, a grammar automaton greys out invalid tokens and the state machine advances alongside the generated JSON.
- **Prereqs:** genai.decoding-and-sampling.
- **Review:** [judgment → revised: Tier 2→1] JSON/schema outputs are an everyday production concern for service/product AI engineers.

### genai.embeddings-semantic-similarity — Text embeddings & similarity search
- **Why:** [SB] The llmgenai bank has a full section on embeddings (benchmarking, short vs long content, improving accuracy). It is also in amitshekhar (Vector DB & embeddings, ~26 questions) and Chip Huyen ch. 3 "Introduction to embedding".
- **Probes:**
  - Sentence embeddings vs token embeddings.
  - Bi-encoder training via contrastive loss with in-batch negatives (preview).
  - Cosine vs dot vs L2: equivalent if normalised.
  - Asymmetric query/document prefixes.
  - Dimensionality and Matryoshka truncation.
  - Why domain mismatch hurts.
  - MTEB as a starting point, not a decision.
- **Misconceptions:**
  - "High cosine = relevant/true".
  - "LLM hidden states are good embeddings out of the box".
  - "Embeddings handle exact IDs/keywords well".
- **Anim ★★:** sentences become points in 2-D (projected). Paraphrases cluster and negation lands deceptively close. A query arrow with an angle readout shows cosine similarity.
- **Prereqs:** genai.token-embeddings-and-unembedding.
- **Review:** [judgment → confirmed] kept in Tier 1.

### genai.chunking-strategies — Document parsing & chunking for RAG
- **Why:** [SB] llmgenai has a whole section (chunk size, methods, finding the ideal size, tables/lists/charts, production indexing).
- **Probes:**
  - Fixed-size with overlap vs recursive/structural (headings) vs semantic chunking.
  - Size trade-off (precision vs context).
  - Parent-child / small-to-big retrieval.
  - Contextual chunk headers.
  - Tables and PDFs (parsing is usually the real problem).
  - Metadata for filtering.
- **Misconceptions:**
  - "There is a universal best chunk size".
  - "Semantic chunking is always better".
- **Anim ★★:** a document with a sliding window cutting chunks. A sentence gets split mid-thought, overlap rescues it, and structural splitting aligns with headings.
- **Prereqs:** genai.rag-pipeline.
- **Review:** [judgment → revised: Tier 2→1] chunking is the first thing interviewers probe in any RAG design.

### genai.rag-pipeline — Retrieval-augmented generation end to end
- **Why:** [SB] It is the #1 applied system-design prompt (KDnuggets, DataCamp RAG guide, LinkedIn interviewer lists, Chip Huyen ch. 6). Take-homes are often "build a RAG".
- **Probes:**
  - Pipeline: ingest → parse → chunk → embed → index, then query → (rewrite) → retrieve → rerank → assemble the prompt → generate with citations.
  - RAG vs fine-tuning vs long context.
  - Freshness, access control (filter before retrieval), cost/latency budget.
  - "Answer is wrong though the right doc exists — debug it": was it retrieved, ranked, in context, or ignored?
- **Misconceptions:**
  - "RAG eliminates hallucination".
  - "Bigger top-k is always safer" (it adds distractors and cost).
  - "Vector DB is required" (BM25 or SQL may suffice).
- **Anim ★★:** a document flows through ingest into chunk cards, then into points in embedding space. A query point lights up its nearest neighbours, which get reranked and slotted into a prompt template, and the generated answer carries citation markers back to the chunks.
- **Prereqs:** genai.embeddings-semantic-similarity.
- **Review:** [judgment → confirmed] kept in Tier 1.

### genai.hybrid-search-and-reranking — Hybrid retrieval (BM25 + dense), fusion & cross-encoder reranking
- **Why:** [SB] The llmgenai "Advanced search" section covers keyword retrieval, hybrid search, merging rankings, fine-tuning rerankers and IR metrics. Chip Huyen ch. 6 "Retrieval algorithms / optimization".
- **Probes:**
  - Why dense misses exact terms/IDs and BM25 misses paraphrases.
  - Reciprocal Rank Fusion: score = Σ 1/(k + rank), with k≈60.
  - Bi-encoder (fast, precomputed) vs cross-encoder (joint, accurate, slow), which gives a retrieve-many-then-rerank-few funnel.
  - Metrics: recall@k, MRR, nDCG.
  - Query rewriting/HyDE (briefly).
- **Misconceptions:**
  - "Rerankers fix bad recall". They can only reorder what was retrieved.
  - "Average the scores across retrievers". The scales are incomparable, so use ranks.
- **Anim ★★★:** two ranked lists (BM25, dense) side by side, RRF scores computed per doc, and the fused list re-sorting. Then a funnel: 1,000 → 50 → 5, with the cross-encoder reading query+doc together.
- **Prereqs:** genai.embeddings-semantic-similarity.
- **Review:** [judgment → confirmed] kept in Tier 1.

### genai.vector-index-hnsw — Approximate nearest-neighbour indexes: HNSW (and IVF/PQ)
- **Why:** [SB] The llmgenai vector-DB section covers internals, LSH, PQ, clustering, comparing indexes and filtering. [J] HNSW is the default in most vector stores (pgvector, Qdrant, Weaviate, Lucene/Elasticsearch, as of 2026).
- **Probes:**
  - Why exact kNN is O(N·d).
  - HNSW: a multi-layer proximity graph with sparse top layers. Search greedily descends from the top-layer entry point and runs a beam search (ef_search) at layer 0.
  - Params M, ef_construction, ef_search, which trade recall vs latency vs memory.
  - Deletes/updates pain.
  - IVF (cluster then probe nprobe lists) and PQ (compress vectors into codebooks).
  - Filtered search problems (pre- vs post-filter).
  - When brute force is fine (<~100k vectors).
- **Misconceptions:**
  - "ANN returns the exact nearest neighbours".
  - "Vector DB = special database you must have".
  - "HNSW is memory-cheap".
- **Anim ★★★:**
  - A layered graph (3 planes).
  - A query starts on the top layer, hops greedily to closer nodes and drops down a layer.
  - At layer 0 a candidate heap of size ef expands.
  - A recall/latency meter changes as ef increases.
  - Chapter 2: IVF Voronoi cells + nprobe.
- **Prereqs:** genai.embeddings-semantic-similarity.
- **Review:** [judgment → confirmed] kept in Tier 1.

### genai.llm-evaluation — Evaluating LLM systems (offline evals, LLM-as-judge, regression)
- **Why:** [SB] "Evals are the round people flunk" (techinterview.org 2026). Interviewer lists ask "build an eval set and decide if a change is safe to ship" and "evaluate retrieval separately from generation". Chip Huyen devotes ch. 3–4 to it.
- **Probes:**
  - Build a golden set from real traffic and failures, with slices.
  - Reference-based vs reference-free metrics.
  - Functional correctness (code/tests).
  - LLM-as-judge biases (position, verbosity, self-preference) and calibration against humans.
  - Pairwise vs pointwise.
  - Statistical significance on small sets.
  - Component evals for RAG: retrieval recall@k / context precision vs faithfulness/groundedness vs answer relevance.
  - Online A/B and user feedback.
  - Benchmark contamination.
- **Misconceptions:**
  - "Public benchmark scores predict my use case".
  - "BLEU/ROUGE are fine for chat".
  - "One judge prompt = ground truth".
  - Conflating faithfulness with correctness (the Educative "common mistake").
- **Anim ★:** a pipeline diagram plus a confusion of judge biases (swap A/B order and the verdict flips) works as a short animation. Most value is text plus scenario questions.
- **Prereqs:** genai.rag-pipeline (for RAG-specific chapter).
- **Review:** [judgment → confirmed] kept in Tier 1.

### genai.hallucination — Hallucination: causes, detection & mitigation
- **Why:** [SB] Every bank has a hallucination section ("forms of hallucination; controls at different levels"). System-design answers that skip it "feel incomplete" (PracHub-derived guide).
- **Probes:**
  - Intrinsic vs extrinsic (contradicts source vs unsupported).
  - Causes: next-token objective rewards plausible text, knowledge gaps, exposure to the long tail, decoding randomness, retrieval misses.
  - Mitigations: grounding plus citations, abstention ("I don't know") prompts and training, constrained outputs, self-consistency, chain-of-verification, claim-level NLI checks.
  - Measuring hallucination rate.
- **Misconceptions:**
  - "Temperature 0 stops hallucination".
  - "RAG solves it".
  - "Confidence/logprob reliably flags it".
- **Anim ★:** text plus questions is better. An optional single chapter shows a claim-extraction → evidence-check flow.
- **Prereqs:** genai.decoding-and-sampling, genai.rag-pipeline.
- **Review:** [judgment → confirmed] kept in Tier 1.

### genai.tool-calling-and-agents — Tool calling & the agent loop (ReAct)
- **Why:** [SB] The agents section is the second largest in amitshekhar (~54 questions). Others cover ReAct, plan-and-execute and function calling, plus Chip Huyen ch. 6 "Agents: tools, planning, failure modes". Interviewers ask "what fallback if the LLM fails mid-task?", "evaluate an agent beyond its final answer", and "design a coding agent".
- **Probes:**
  - How function calling actually works: JSON-schema tool specs go into the prompt, the model emits structured call tokens, the runtime executes and the result is appended.
  - Loop termination, max-steps and budget.
  - Error handling and retries.
  - Planning vs reactive.
  - Compounding error: per-step success p over n steps ≈ pⁿ.
  - Trajectory evals.
  - When a fixed workflow beats an agent.
  - Least-privilege tools.
- **Misconceptions:**
  - "The model executes the tool".
  - "More autonomy = better".
  - "Multi-agent is inherently better than one agent with good tools".
- **Anim ★★:** a loop diagram showing thought → tool call JSON → runtime executes → observation appended to context → next step. The context bar grows each iteration, and a failure branch shows retry/abort.
- **Prereqs:** genai.decoding-and-sampling.
- **Review:** [judgment → confirmed] kept in Tier 1.

### genai.prompt-injection — Prompt injection & jailbreaks (LLM security basics)
- **Why:** [SB] The llmgenai "Prompt hacking" section (attacks, defenses) and the amitshekhar Safety section (~46 questions). Chip Huyen ch. 5 "Defensive prompt engineering". [J] It is the most-asked safety topic for applied roles, especially with agents/RAG ingesting untrusted text.
- **Probes:**
  - Direct vs indirect injection: instructions hidden in retrieved docs, web pages or tool outputs.
  - Why it is unsolved: instructions and data share one channel.
  - Data exfiltration via tool calls/markdown images.
  - Defenses in depth: privilege separation, allow-listed tools, human confirmation for side effects, output filtering, input classifiers, spotlighting/delimiting.
  - Jailbreak vs injection.
- **Misconceptions:**
  - "A strong system prompt prevents injection".
  - "Delimiters/escaping solve it".
  - "Only chatbots are affected".
- **Anim ★★:** an agent reads a web page containing hidden text. That text flows into the context and rides along into a tool call (exfiltration). Then a privilege boundary blocks it.
- **Prereqs:** genai.tool-calling-and-agents.
- **Review:** [judgment → confirmed] kept in Tier 1.

---

## 3. Tier 2 — Strong (23)

### genai.token-embeddings-and-unembedding — Token embeddings, logits & the LM head
- **Why:** [SB] "How are tokens converted to embeddings" appears in KalyanKS and amitshekhar. [J] It is the bridge every later lesson needs (vocab × d_model lookup, tied weights, logits → softmax).
- **Probes:** Embedding matrix shape. Weight tying. Why the output layer is huge for large vocabularies. What a logit is. Softmax temperature as a preview.
- **Misconceptions:** "Embeddings are fixed word2vec-style vectors". They are trained end-to-end and contextualized after layer 0.
- **Anim ★★:** token IDs indexing rows of a matrix → vectors flowing up the stack → final hidden state dotted with every vocab row → logit bar chart → softmax distribution.
- **Prereqs:** genai.tokenization-bpe.
- **Review:** [judgment → revised: Tier 1→2] Short bridge lesson; its content (lookup, logits, softmax) is largely re-taught in tokenization, attention and decoding. Author as a Short before scaled-dot-product-attention if desired.

### genai.prefill-vs-decode — Prefill vs decode: compute-bound vs memory-bound inference
- **Why:** [SB] Banks cover latency vs throughput, bottlenecks, TTFT, and metrics. Chip Huyen ch. 9 "Inference performance metrics". [J] It is the single concept that unlocks every serving question.
- **Probes:**
  - Prefill processes the prompt in parallel and is compute-bound, which drives TTFT.
  - Decode does one token per step, reading all weights plus the KV cache for little compute. It is memory-bandwidth-bound and drives TPOT/ITL.
  - Arithmetic intensity / roofline intuition.
  - Why batching helps decode throughput nearly for free until compute-bound.
  - Rough tokens/s ≈ bandwidth / bytes of weights at batch 1.
- **Misconceptions:**
  - "More FLOPs GPU = faster chat at batch 1".
  - "Latency and throughput move together".
- **Anim ★★★:** a GPU drawn as compute units plus an HBM pipe. In prefill, many tokens saturate the compute units. In decode, the pipe is saturated streaming weights while compute idles. A roofline chart places a dot moving as batch size grows.
- **Prereqs:** genai.kv-cache.
- **Review:** [judgment → revised: Tier 1→2] serving-internals; the applied audience needs the TTFT/TPOT vocabulary (covered in inference-metrics-and-cost and the kv-cache lesson) more than roofline analysis.

### genai.gqa-mqa — Grouped-query & multi-query attention
- **Why:** [SB] Blind reports the KV cache plus GQA tested together, and prep guides say "models moved to GQA because the KV cache, not compute, is the bottleneck". [J] It is short but high-yield.
- **Probes:**
  - MHA has G=H KV heads and MQA has G=1. GQA sits in between.
  - KV-memory saving = H/G.
  - Quality trade-off.
  - Implementing it with repeat_interleave/broadcast.
  - Mention of MLA (DeepSeek's latent KV compression) as the next step.
- **Misconceptions:**
  - "GQA reduces query heads".
  - "GQA speeds up training a lot". Its main win is inference memory/bandwidth.
- **Anim ★★:** 8 query heads, each with its own K/V. K/V heads collapse into 2 shared groups with arrows fanning out, and the KV-cache gauge shrinks 4×.
- **Prereqs:** genai.kv-cache.
- **Review:** [judgment → revised: Tier 1→2] Short; hand-coding GQA is a lab-loop follow-up. Keep as a chapter of kv-cache or a Short lesson; GQA numbers live in the kv-cache worked example.

### genai.dpo — Direct Preference Optimization
- **Why:** [SB] Common follow-up "DPO vs PPO". The DPO paper (Rafailov et al., 2023). Studies are mixed: tuned PPO can beat DPO (Xu et al., 2024).
- **Probes:**
  - Derivation sketch: the optimal KL-constrained policy implies an implicit reward β·log(π/π_ref).
  - Loss: −log σ(β[(log π_θ(y_w|x) − log π_ref(y_w|x)) − (log π_θ(y_l|x) − log π_ref(y_l|x))]).
  - No reward model and no sampling; it is offline.
  - Trade-offs: off-policy data, can over-optimise, and pushes down the likelihood of both responses.
  - Role of β.
- **Misconceptions:**
  - "DPO removes the reference model".
  - "DPO strictly dominates PPO".
- **Anim ★:** mostly equation-stepping. A light animation of chosen/rejected log-prob bars moving apart relative to the reference. Maybe fold into a 2-chapter lesson.
- **Prereqs:** genai.rlhf.
- **Review:** [judgment → revised: Tier 1→2] applied roles ask "DPO vs PPO" conceptually; covered as a chapter/question in genai.rlhf. Keep the ID for the maths lesson.

### genai.scaling-laws — Scaling laws & compute-optimal training (Chinchilla)
- **Why:** [SB] "Scaling laws" appears in the KalyanKS pretraining/scaling section and amitshekhar. Chip Huyen ch. 2 "Model size".
- **Probes:**
  - Loss is a power law in params N, data D and compute C.
  - C ≈ 6·N·D FLOPs.
  - Chinchilla (Hoffmann et al., 2022): about 20 tokens/param is compute-optimal for training.
  - Why modern models are "over-trained" far past Chinchilla, e.g. Llama 3 8B on ~15T tokens (2024), because inference cost dominates.
  - Data walls, test-time compute scaling (2024–2026).
- **Misconceptions:**
  - "Chinchilla says always use 20 tok/param". It is optimal only for training compute, not total cost.
  - "Emergent abilities are sharp phase transitions". This is partly an artifact of discontinuous metrics (Schaeffer et al., 2023).
- **Anim ★ (chart-led):** a log-log loss curve, an iso-FLOP curve with an optimum marker, and an explorable N vs D slider. Better as a short lesson with one interactive chart plus questions.
- **Prereqs:** genai.next-token-pretraining.
- **Review:** [judgment → revised: Tier 1→2] text/chart-led, rarely probed beyond "Chinchilla ~20 tok/param"; keep as Short lesson.

### genai.continuous-batching — Static vs continuous (in-flight) batching
- **Why:** [SB] KalyanKS explicitly covers "batching (static vs continuous)". Chip Huyen ch. 9 "Inference service optimization".
- **Probes:**
  - With static batching, all sequences wait for the longest one (head-of-line blocking).
  - Continuous batching schedules at iteration level, admitting and evicting requests every decode step (Orca, 2022; vLLM, TGI, SGLang).
  - Chunked prefill.
  - Throughput vs p99 latency.
- **Misconceptions:**
  - "Batching adds latency proportional to batch size".
  - "Requests in a batch must have equal length".
- **Anim ★★★:** a Gantt chart of GPU steps. In static mode there are idle "bubble" slots after short requests finish. In continuous mode new requests slide into freed slots each step.
- **Prereqs:** genai.prefill-vs-decode.

### genai.paged-attention — PagedAttention & KV-cache memory management
- **Why:** [SB] It is the amitshekhar answer to "managing a growing KV cache". The KalyanKS KV-memory question.
- **Probes:**
  - Why contiguous pre-allocation wastes memory (internal/external fragmentation; the vLLM paper, Kwon et al. 2023, reports large waste in prior systems).
  - Fixed-size blocks with a block table, analogous to OS virtual memory.
  - Copy-on-write sharing for parallel sampling/beam.
  - Prefix caching.
  - Preemption/swap.
- **Misconceptions:**
  - "PagedAttention changes the attention math".
  - "It reduces the KV size per token".
- **Anim ★★★:** a GPU memory grid. Left: contiguous per-request reservations with large empty tails. Right: small blocks allocated on demand, scattered, with a block table mapping logical → physical. Two samples share prefix blocks.
- **Prereqs:** genai.kv-cache, genai.continuous-batching.
- **Review note:** Tier 2 (serving internals); intuition-level OS-paging analogy is enough for this audience.

### genai.speculative-decoding — Speculative decoding
- **Why:** [SB] Explicitly listed in KalyanKS. [J] It is a favourite "how would you cut latency without changing outputs?" follow-up.
- **Probes:**
  - A cheap draft model (or extra heads such as Medusa/EAGLE, or n-gram lookup) proposes k tokens. The target model verifies all k in one parallel forward pass.
  - Accept/reject via the modified rejection sampling rule, which keeps the output distribution exactly the target's.
  - Speed-up depends on acceptance rate and draft cost.
  - Why it exploits memory-bound decode.
  - It helps less at high batch sizes.
- **Misconceptions:**
  - "It approximates the big model".
  - "It always speeds up". Gains drop at large batch or low acceptance.
- **Anim ★★★:** the draft writes 5 tokens in light ink. The target checks them in one pass, ticks appear on the first 3, the 4th is rejected and resampled from the residual distribution, and a timeline compares this with 5 sequential target steps.
- **Prereqs:** genai.prefill-vs-decode, genai.decoding-and-sampling.
- **Review:** [judgment → confirmed] stays Tier 2.

### genai.flash-attention — FlashAttention (IO-aware exact attention)
- **Why:** [SB] Listed in KalyanKS and the Towards AI 2026 refresher. The llmgenai question "faster responses without attention approximation" is basically this.
- **Probes:**
  - The bottleneck is HBM reads/writes of the n×n score matrix, not FLOPs.
  - Fix: tile Q/K/V into SRAM, use online softmax (running max and sum rescaling), and never materialise the full matrix. Memory is O(n), FLOPs are still O(n²), and the result is exact.
  - Recompute in the backward pass.
- **Misconceptions:**
  - "FlashAttention is approximate/sparse".
  - "It reduces complexity to linear".
- **Anim ★★★:** HBM vs SRAM boxes. Tiles of K/V stream through SRAM while a running max and sum update per row with a rescale step. A byte-traffic counter compares this with naive attention.
- **Prereqs:** genai.scaled-dot-product-attention, genai.prefill-vs-decode.
- **Review note:** inference-internals depth; keep Tier 2 and teach at intuition level (tiling + online softmax), not kernel detail.

### genai.mixture-of-experts — Mixture of Experts (sparse MoE)
- **Why:** [SB] Appears in three banks (KalyanKS twice, llmgenai misc). [J] It is the frontier open-model default as of 2025–26 (Mixtral 8x7B: top-2 of 8, ~47B total / ~13B active; DeepSeek-V3: 671B total / ~37B active, Dec 2024).
- **Probes:**
  - Router softmax and top-k gating per token, per layer (it replaces the FFN).
  - Total vs active params.
  - Memory still holds all experts.
  - Load-balancing auxiliary loss / aux-free bias balancing.
  - Expert capacity and token dropping.
  - Expert parallelism and all-to-all communication.
  - Experts aren't topic specialists in a human sense.
- **Misconceptions:**
  - "MoE 8×7B = 56B compute".
  - "MoE saves memory".
  - "Each expert = a domain".
- **Anim ★★★:** tokens arrive at a router. Bars show gate scores, the top-2 expert boxes light up per token, outputs are weighted and summed, and an expert-load histogram goes skewed then balanced with the aux loss.
- **Prereqs:** genai.transformer-block.
- **Review:** [judgment → confirmed] stays Tier 2.

### genai.long-context — Long context: costs, extension & "lost in the middle"
- **Why:** [SB] Banks cover extending context length, context windows, and local vs global attention. Chip Huyen ch. 5 "Context length and efficiency".
- **Probes:**
  - Attention is O(n²) and the KV cache is linear in n.
  - Extension methods: RoPE position interpolation / NTK / YaRN plus long-context fine-tuning, sliding-window attention, ring attention for training.
  - "Lost in the middle" (Liu et al., 2023): U-shaped recall by position.
  - Needle-in-haystack is a weak test.
  - Long context vs RAG trade-offs (cost, latency, distractors).
  - Prompt/prefix caching.
- **Misconceptions:**
  - "A 1M-token window means the model uses all 1M tokens well".
  - "Long context makes RAG obsolete".
- **Anim ★★:** a context ribbon grows. The cost curves (quadratic attention, linear KV) rise. A U-shaped accuracy curve shows the needle position.
- **Prereqs:** genai.positional-encoding-rope, genai.kv-cache.

### genai.contrastive-embedding-training — Training retrievers: contrastive loss, bi- vs cross-encoders
- **Why:** [SB] llmgenai ("improve sentence transformers", "fine-tune rerankers"). [J] It is a deeper follow-up for applied scientists.
- **Probes:**
  - InfoNCE with in-batch negatives (why batch size matters).
  - Hard-negative mining.
  - Bi-encoder vs cross-encoder vs late interaction (ColBERT).
  - Synthetic query generation for domain adaptation.
  - Evaluation with recall@k.
- **Misconceptions:** "Random negatives are enough".
- **Anim ★★:** an embedding space where the positive pair is pulled together and in-batch negatives pushed apart. A hard negative sits stubbornly close.
- **Prereqs:** genai.embeddings-semantic-similarity.
- **Review:** [judgment → confirmed] stays Tier 2.

### genai.reasoning-models-and-test-time-compute — Reasoning models, RL with verifiable rewards & test-time compute
- **Why:** [SB] Chip Huyen ch. 2 "Test time compute". [J] It is fast-moving and now asked at labs: o1 (Sep 2024), DeepSeek-R1 (Jan 2025), GRPO (DeepSeekMath, 2024).
- **Probes:**
  - Sampling more or thinking longer trades compute for accuracy.
  - Best-of-N with a verifier.
  - RLVR: reward from unit tests/answer checking.
  - GRPO: group-relative advantages with no value model.
  - Process vs outcome reward models.
  - Cost/latency implications.
  - Overthinking.
- **Misconceptions:**
  - "Reasoning models are a different architecture". They are the same transformer with different post-training.
  - "Longer thinking always helps".
- **Anim ★★:** N sampled solutions fan out, a verifier ticks/crosses each, the GRPO group mean is drawn as a line, and advantages appear as bars above and below it.
- **Prereqs:** genai.rlhf.
- **Review:** [judgment → confirmed] stays Tier 2.

### genai.training-memory-math — Training memory math & mixed precision
- **Why:** [SB] Chip Huyen ch. 7 "Memory math / numerical representations". KalyanKS mixed precision. llmgenai "infrastructure estimates", FP8, low-precision training.
- **Probes:**
  - Mixed-precision Adam ≈ 16 bytes/param: fp16/bf16 weights 2 + grads 2 + fp32 master 4 + Adam m 4 + v 4. Activations come on top.
  - Activation checkpointing.
  - bf16 vs fp16 (exponent range, so no loss scaling) vs fp8.
  - Inference ≈ 2 bytes/param plus the KV cache.
  - Gradient accumulation.
- **Misconceptions:**
  - "A 7B model needs 14 GB to train".
  - "bf16 is more precise than fp16". It has fewer mantissa bits and more range.
- **Anim ★★:** a GPU memory bar stacks segments (weights, grads, optimizer, activations) as the model size slider grows. A float bit layout compares fp32/fp16/bf16/fp8.
- **Prereqs:** genai.transformer-block.

### genai.distributed-training-parallelism — Data, tensor, pipeline parallelism & ZeRO/FSDP
- **Why:** [SB] KalyanKS "model parallelism, distributed multi-GPU inference". [J] It is a standard ML-infra follow-up.
- **Probes:**
  - DP replicates everything and all-reduces grads.
  - ZeRO-1/2/3 / FSDP shard optimizer state, grads and params.
  - Tensor parallel splits matmuls within a layer (needs a fast interconnect).
  - Pipeline parallel splits layers (bubbles, micro-batches).
  - Expert parallel for MoE.
  - What to use when.
- **Misconceptions:**
  - "FSDP is model parallelism with no communication cost".
  - "Pipeline parallel has no idle time".
- **Anim ★★★:** 4 GPUs. A DP chapter shows identical copies plus all-reduce arrows. ZeRO-3 shows shards gathered just-in-time. TP shows a matrix split by columns. PP shows a Gantt chart with bubbles.
- **Prereqs:** genai.training-memory-math.
- **Review:** [judgment → confirmed] stays Tier 2.

### genai.llm-as-judge — LLM-as-a-judge in depth
- **Why:** [SB] Chip Huyen ch. 3 has a full section. Educative (judge plus human calibration). The interviewer question "how to keep an LLM judge honest".
- **Probes:**
  - Rubric design.
  - Pairwise with position swapping.
  - Biases (verbosity, self-preference, position).
  - Agreement with humans (Cohen's κ).
  - Judge drift when the judge model changes.
  - Cost.
- **Misconceptions:** "A judge that agrees with itself is calibrated".
- **Anim ★:** text plus questions.
- **Prereqs:** genai.llm-evaluation.
- Could merge into llm-evaluation as a chapter. Kept separate for recall granularity.

### genai.prompt-and-semantic-caching — Prefix (prompt) caching & semantic caching
- **Why:** [SB] Chip Huyen ch. 10 "Reduce latency with caches". [J] Provider prompt caching (2024+) is a real cost lever.
- **Probes:**
  - Prefix caching reuses the KV cache for shared prompt prefixes, so put static content first.
  - Semantic cache = embedding lookup of past queries, with a staleness/false-hit risk.
  - Exact-match caching.
- **Misconceptions:** "Semantic caching is safe for any query".
- **Anim ★★:** two requests share a system-prompt prefix. The KV blocks are reused and only the suffix is computed, with a TTFT comparison.
- **Prereqs:** genai.kv-cache.
- **Review:** [judgment → confirmed] stays Tier 2.

### genai.guardrails-and-moderation — Guardrails, moderation & output safety
- **Why:** [SB] Chip Huyen ch. 10 "Put in guardrails". amitshekhar Safety (~46 questions).
- **Probes:**
  - Input/output classifiers.
  - PII redaction.
  - Refusal calibration (over-refusal vs under-refusal).
  - Topical rails.
  - Latency cost.
  - Layered defense.
  - Red-teaming basics.
- **Misconceptions:** "Guardrails are a single model call that makes the system safe".
- **Anim ★:** text.
- **Prereqs:** genai.prompt-injection.

### genai.distillation — Knowledge distillation & synthetic data
- **Why:** [SB] Chip Huyen ch. 8 "Model distillation / AI-powered data synthesis". [J] It is how many small models are made (2024–26).
- **Probes:**
  - Soft-label (logit) distillation with temperature vs sequence-level (fine-tune on teacher outputs).
  - Synthetic data quality filtering.
  - Model collapse risk.
  - License/ToS issues.
- **Misconceptions:** "A distilled student matches the teacher across the board".
- **Anim ★★:** the teacher's soft distribution vs the one-hot label, with the student matching the soft bars.
- **Prereqs:** genai.next-token-pretraining.
- **Review:** [judgment → confirmed] stays Tier 2.

### genai.encoder-decoder-architectures — Encoder-only vs decoder-only vs encoder-decoder
- **Why:** [SB] KalyanKS (encoder/decoder roles, architecture types) and llmgenai ("architecture types").
- **Probes:**
  - BERT (bidirectional, MLM, used for embeddings/classification).
  - GPT (causal, generation).
  - T5 (seq2seq, cross-attention).
  - Why decoder-only won for general LLMs.
  - Where encoders still win (retrieval, classification, latency).
- **Misconceptions:** "Encoders are obsolete".
- **Anim ★★:** three attention-mask patterns side by side (full, causal, encoder-full plus decoder-causal plus cross).
- **Prereqs:** genai.causal-mask-and-autoregression.

### genai.multimodal-vlm — Vision-language models basics
- **Why:** [SB] amitshekhar Multimodal (~51 questions). Chip Huyen ch. 6 "RAG beyond texts". [J] It is lower frequency in interviews than the question count suggests.
- **Probes:**
  - ViT patches become tokens.
  - CLIP contrastive image-text pretraining.
  - Projector/adapter into the LLM's embedding space (LLaVA style).
  - Image token cost.
  - OCR-free document understanding.
- **Misconceptions:** "VLMs 'see' pixels like a CNN classifier at full resolution".
- **Anim ★★:** an image is cut into a patch grid, patches are flattened into a token sequence, and that sequence is concatenated with text tokens.
- **Prereqs:** genai.transformer-block, genai.embeddings-semantic-similarity.
- **Review:** [judgment → confirmed] stays Tier 2.

### genai.agent-memory-and-context-engineering — Agent memory & context management
- **Why:** [SB] Chip Huyen ch. 6 "Memory". [J] "Context engineering" became the 2025–26 term for picking what enters the window. Keep it concept-level, not product-level.
- **Probes:**
  - Short-term (window) vs long-term (retrieved store) memory.
  - Summarisation/compaction.
  - Tool-output truncation.
  - Context budget allocation.
  - Failure modes (stale memory, poisoning).
- **Misconceptions:** "Just put everything in the context".
- **Anim ★★:** a context window bar with segments (system, tools, history, retrieved). As the conversation grows, compaction summarises the old turns.
- **Prereqs:** genai.tool-calling-and-agents, genai.long-context.
- **Review:** [judgment → confirmed] stays Tier 2.

### genai.inference-metrics-and-cost — Serving metrics & cost estimation (TTFT, TPOT, throughput, $/token)
- **Why:** [SB] Chip Huyen ch. 9 "Inference performance metrics". llmgenai "estimating SaaS vs open-source costs". KalyanKS metrics.
- **Probes:**
  - TTFT, TPOT/ITL, end-to-end latency, tokens/s per user vs aggregate.
  - Goodput under an SLO.
  - Back-of-envelope GPU count for X QPS.
  - API vs self-host break-even.
- **Misconceptions:** "Average latency is the metric to report".
- **Anim ★:** text plus a worked calculation.
- **Prereqs:** genai.prefill-vs-decode.

---

---

## 4. Tier 3 — Niche / optional (10)

| ID | Title | Why optional / when it matters | Anim |
|---|---|---|---|
| `genai.multi-head-latent-attention` | MLA (DeepSeek-V2/V3) | Low-rank latent KV compression. Lab/infra roles only (2024–26). | ★★ |
| `genai.state-space-models` | SSMs / Mamba & hybrids | Linear-time alternative. Asked occasionally as "limitations of transformers". | ★★ |
| `genai.sliding-window-sparse-attention` | Sliding-window & sparse attention | Mistral-style SWA, attention sinks/StreamingLLM. Could be a chapter of long-context. | ★★★ |
| `genai.kv-cache-compression` | KV-cache quantization, eviction, offloading | Deep serving follow-up (prep sources list it). | ★★ |
| `genai.model-merging` | Model merging (task arithmetic, TIES, SLERP) | Chip Huyen ch. 7 mentions it. Hobbyist/open-model niche. | ★ |
| `genai.late-interaction-colbert` | Late-interaction retrieval (ColBERT) | Strong retrieval roles only. | ★★ |
| `genai.graph-rag` | Graph-based RAG | Occasionally asked for multi-hop queries. Mostly hype as a default; teach when it helps. | ★ |
| `genai.constitutional-ai-rlaif` | RLAIF / Constitutional AI | AI feedback replacing human labels. Safety-leaning roles. | ★ |
| `genai.mcp-tool-protocols` | Tool protocols (e.g. MCP) | Appears in amitshekhar's title. Keep to the concept (standard tool/resource discovery over a client-server protocol), not the SDK (as of 2026). | ★ |
| `genai.diffusion-language-models` | Diffusion LMs vs autoregressive | KalyanKS has a question. Emerging (2025–26); state the uncertainty. | ★★ |

---

## 5. Fluff / skip list

- **LangChain / LlamaIndex / CrewAI / AutoGen APIs.** Framework-of-the-month. The LinkedIn interviewer list even asks "can you solve this without an LLM or vector DB?".
- **Vector DB vendor comparisons (Pinecone vs Weaviate vs Qdrant...).** Teach HNSW/IVF/filtering instead. Vendor features churn.
- **Leaderboard numbers and "which model is best" trivia (MMLU scores, Arena Elo).** Stale within months, and contamination makes them weak evidence. Teach benchmark *literacy* in `genai.llm-evaluation`.
- **Exact parameter counts and release dates of many models.** Keep only the anchors needed for worked examples (Llama-2/3, Mixtral, DeepSeek-V3).
- **"Prompt engineering" tip lists and magic phrases ("you are an expert...", tipping).** Model-specific and non-transferable. Covered conceptually by `genai.in-context-learning-and-prompting`.
- **Every PEFT variant (prefix tuning, P-tuning, IA³, adapters, DoRA, VeRA...).** One line each inside `genai.lora-qlora`, not separate concepts.
- **Every RoPE scaling variant as its own concept.** One chapter of `genai.long-context`.
- **BLEU/ROUGE deep dives.** Legacy for open-ended generation. Mention as an anti-pattern in evals.
- **RNN/LSTM history and word2vec internals.** These belong to the classical ML/NLP domain. Keep a one-line "why transformers replaced RNNs" in the transformer block.
- **AGI timelines, "emergence" mysticism, consciousness debates.** Not interview material. Note emergent-ability metric artifacts as a misconception in scaling laws.
- **"Multi-agent swarm" architectures as a default.** Hype. Interviewers reward knowing when a fixed workflow beats an agent.
- **Hosted product feature tours (assistants APIs, specific playgrounds).** Product docs, not concepts.
- **Hand-tuning GGUF quant variant names (Q4_K_M vs Q5_K_S...).** Hobbyist detail. Teach group-wise quantization principles instead.

---

## 6. Interview question seeds (`genai.q.*`)

1. `genai.q.attention-from-scratch` — Implement causal multi-head self-attention in NumPy/PyTorch without built-ins, with a numerically stable softmax. Follow-ups: shapes, where the mask goes, why √d_k. *(Lab loops — Blind.)*
2. `genai.q.kv-cache-size` — Estimate the KV-cache memory for a 70B-class model (80 layers, 8 KV heads, d_head 128, fp16) at 32k context and batch 16. What dominates GPU memory, and what would you change? (Answer: 2·80·8·128·2 B ≈ 320 KB/token → ~10.5 GB/seq → ~168 GB for the batch.)
3. `genai.q.add-kv-cache-and-gqa` — Extend your attention implementation with a KV cache, then convert it to GQA. What changes in memory and in the code? *(Reported for Anthropic, Blind.)*
4. `genai.q.why-decode-memory-bound` — Why is batch-1 generation slow even on a GPU with huge FLOPs, and why does batching raise throughput almost for free?
5. `genai.q.temperature-zero-nondeterminism` — You set temperature=0 but still see different outputs across calls. Why? (Floating-point non-associativity under varying batch composition, MoE routing, kernel choice.)
6. `genai.q.strawberry-tokenization` — Why do LLMs miscount letters or fail at multi-digit arithmetic, and what does that say about tokenization?
7. `genai.q.lora-vs-full-finetune` — Fine-tune a 7B model on one 24 GB GPU. Walk through the memory math for full fine-tuning vs LoRA vs QLoRA, and what you lose.
8. `genai.q.rag-right-doc-wrong-answer` — The correct document is in the corpus but the RAG answer is wrong. Debug it step by step (ingest/chunking → recall@k → rerank → context position → generation faithfulness).
9. `genai.q.design-support-rag` — Design a customer-support RAG assistant: clarifying questions, architecture, access control, latency/cost budget, eval plan, hallucination mitigation.
10. `genai.q.safe-to-ship-eval` — You changed the prompt/model. How do you build an eval set and decide whether it is safe to ship? How do you evaluate retrieval separately from generation?
11. `genai.q.dpo-vs-ppo` — Compare RLHF-PPO with DPO: what each optimises, the role of the KL/reference model, compute cost, and when you'd pick each.
12. `genai.q.hybrid-search-why` — When does dense retrieval fail where BM25 succeeds, and how do you combine them? Why fuse ranks rather than scores?
13. `genai.q.agent-fails-midtask` — Your agent fails at step 7 of 10. What fallbacks, retries, budgets and trajectory-level evals do you put in place? When would you not use an agent?
14. `genai.q.indirect-prompt-injection` — Your agent browses the web and can send email. How could a web page exfiltrate user data, and what layered defenses do you add?
15. `genai.q.moe-active-vs-total` — Mixtral 8x7B: why is it roughly 47B params but about 13B "active", and how does that affect training FLOPs, inference latency and GPU memory?

---

## 7. Sources

Fetched in full:
- https://github.com/chiphuyen/aie-book/blob/main/ToC.md — full TOC of Chip Huyen's *AI Engineering* (2025). It is the backbone for applied-track coverage: sampling, evals, RAG/agents, fine-tuning memory math, inference, guardrails/caches.
- https://raw.githubusercontent.com/amitshekhariitbhu/ai-engineering-interview-questions/main/README.md — ~630 questions in 15 sections. LLM fundamentals is largest, followed by agents, LLMOps, multimodal and system design. Includes KV-cache/PagedAttention Q&A.
- https://github.com/KalyanKS-NLP/LLM-Interview-Questions-and-Answers-Hub — ~115 questions. Strong on transformer internals, decoding, KV cache, batching (static vs continuous), speculative decoding, Flash Attention, MoE, RAG vs fine-tuning, scaling laws.
- https://github.com/llmgenai/LLMInterviewQuestions — 100+ questions. Deep RAG sections (chunking, embeddings, vector DB internals, hybrid search, rerankers, IR metrics), prompt hacking, hallucination control, KV-cache sizing.

Seen via search snippets only (full page blocked or not fetched):
- https://www.teamblind.com/post/recent-ml-interview-loops-at-openai-anthropic-databricks-mercor-what-i-learned-xl3yizf4 — hand-coded MHA is "table stakes"; Anthropic reportedly tests KV cache and GQA in one hour. Anecdotal.
- https://www.techinterview.org/post/3233474925/ml-engineer-interview-post-llm-era/ — 2026: attention from scratch common at labs but not universal; LLM-system design is the most common design question.
- https://www.techinterview.org/post/3233476824/ai-engineer-interview-rag-agents-evals/ — 2026 (updated Jul 2026): loops of 4–5 rounds; evals are the round people flunk.
- https://www.techinterview.org/post/3233476821/what-llm-interviewers-ask-about-transformers/ — transformer probes; RoPE/GQA framing.
- https://pub.towardsai.net/things-not-to-miss-a-high-signal-refresher-for-ml-engineering-interviews-in-2026-dd7ff63ce55b — single-head attention with stable softmax, Flash Attention, sliding window, sampling controls.
- https://www.datacamp.com/blog/ai-engineer-interview-questions — applied interviews prioritise systems thinking: chatbot design, latency and quality monitoring.
- https://www.datacamp.com/blog/rag-interview-questions — RAG question coverage.
- https://www.kdnuggets.com/?p=206628 — frequent design prompts (late 2025–early 2026): chatbot, document Q&A/RAG, coding agent, voice assistant.
- https://au.linkedin.com/in/alexowji (and similar LinkedIn interviewer posts) — "design support RAG", "right doc exists but answer wrong", "evaluate an agent beyond final answer", "solve without an LLM/vector DB?".
- https://www.educative.io/courses/grokking-the-machine-learning-system-design-interview/enterprise-rag-evaluation — faithfulness vs relevance vs groundedness; conflating them is a common mistake.
- https://datatalks.club/podwiki/wiki/llm-system-design-interview/ — retrieval for changing knowledge; evals built into the architecture.
- https://spawn08.github.io/system-design-interview/genai_ml_system_design — reference designs with metrics (faithfulness, Recall@K, <3 s latency).
- https://prachub.com/concepts/llm-inference-optimization-and-kv-cache — KV-cache question attributed to an OpenAI onsite.
- https://github.com/SimranAnand1/LLMInterviewQuestions — "how to calculate size of KV cache".
- https://fast.ai/posts/2025-10-16-karpathy-tokenizers and https://simonwillison.net/2024/Feb/20/lets-build-the-gpt-tokenizer/ — Karpathy tokenizer lecture: weirdness traced to tokenization; SolidGoldMagikarp; arithmetic.
- https://arxiv.org/pdf/2305.18290 — DPO paper (Rafailov et al., 2023).
- https://arxiv.org/html/2404.10719v2 — "Is DPO Superior to PPO?" Tuned PPO can beat DPO.
- https://arxiv.org/pdf/2409.11055v3 — quantization study: AWQ vs GPTQ; 4-bit hurts small models more.
- https://dev.to/jovan_chan_9500711396d4e6/local-llm-quantization-explained-gguf-gptq-awq-and-bitsandbytes-compared-4hi — GGUF/GPTQ/AWQ practitioner comparison; calibration-set sizes.

Expert knowledge (not fetched, cited for facts): Vaswani et al. 2017; RoPE (Su et al. 2021); Chinchilla (Hoffmann et al. 2022); LoRA (Hu et al. 2021); QLoRA (Dettmers et al. 2023); vLLM/PagedAttention (Kwon et al. 2023); FlashAttention (Dao et al. 2022); speculative decoding (Leviathan et al. 2023; Chen et al. 2023); Orca (Yu et al. 2022); HNSW (Malkov & Yashunin 2016/2018); Lost in the Middle (Liu et al. 2023); Mixtral (2023/24); DeepSeek-V3 (Dec 2024); DeepSeekMath/GRPO (2024); DeepSeek-R1 (Jan 2025); Schaeffer et al. 2023 on emergence.

Blocked in this sandbox (not consulted): reddit.com, Hacker News (hn.algolia.com), eugeneyan.com, lilianweng.github.io, eitanturok.github.io ("30 Interview Questions on LLM Inference"), cdn.jsdelivr.net (minbpe lecture). The web-search budget (shared across agents) ran out after 14 searches, so Reddit/HN frequency signals come only from snippets and judgment.
