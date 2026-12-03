# Generative AI / LLMs (prefix `genai`) — FINAL curriculum

## Audience & scope
- Serves a fresher or junior engineer preparing for GenAI / LLM-application interviews, starting from "what is an LLM" and climbing to RAG, agents, evals, serving and safety.
- Fresher definitional questions come first and dominate B/I: RAG vs fine-tuning, temperature, what is an embedding, what is a token, what is hallucination, what is a prompt. Every B and I concept has at least one (F) seed.
- Transformer internals are small single-idea steps kept conceptual: no matrix-calculus derivations, no paper history.
- Excluded: general ML and classic deep learning (owned by `ml`, referenced only as `ml.*` prerequisites), vendor API syntax, framework tutorials, release history and leaderboards, GPU kernel engineering, image/audio internals beyond one overview each, research-frontier training topics (PPO, RLAIF, synthetic data, reasoning-RL recipes).
- `content/genai/` holds only `domain.json`; every "maps to existing" is `—`. Question seeds: F fresher, M mid, S senior.

## Learning path
- M1 What generative AI is: vocabulary and the AI / ML / DL / GenAI map.
- M2 Tokens and text: how text becomes numbers.
- M3 Embeddings: meaning as vectors, similarity.
- M4 Attention and the transformer: the architecture one idea at a time.
- M5 How LLMs are trained: pretraining, instruction tuning, RLHF, DPO, distillation.
- M6 Fine-tuning and adaptation: when and how (LoRA).
- M7 Using an LLM: chat roles, context window, sampling controls, structured output.
- M8 Prompting: zero/few-shot, chain of thought, prompt design.
- M9 Limits and hallucination.
- M10 Retrieval-augmented generation (RAG).
- M11 Agents and tool use.
- M12 Evaluation of LLM and RAG quality.
- M13 Inference and serving.
- M14 Safety and responsible use.
- M15 Beyond text: multimodal, diffusion, reasoning models.
- M16 Production LLM apps.

## Concepts

### M1 What generative AI is
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| genai.what-is-generative-ai | What is generative AI | B | — | yes | (F) What is generative AI? (F) How is it different from traditional ML that predicts labels? | — | Side by side: a classifier outputs a label for a photo while a generative model outputs a new photo, text or song [S] |
| genai.ai-ml-dl-genai | AI vs ML vs deep learning vs GenAI | B | genai.what-is-generative-ai, ml.supervised-learning | yes | (F) Difference between AI, ML, DL and GenAI? | — | Nested circles (AI contains ML contains DL contains GenAI) with example tasks dropping into the correct ring [S] |
| genai.neural-net-recap-for-llms | Neural network recap for LLMs | B | ml.layers-mlp | yes | (F) What is a weight or parameter? (F) How does a network learn? | — | A tiny network with weight dots that are nudged after an error, scaling up to a block labelled billions of weights [S] |
| genai.what-is-llm | What is a large language model | B | genai.what-is-generative-ai | yes | (F) What is an LLM and why "large"? (F) What do parameters mean? | — | Text goes into a giant box; the parameter counter ticks up to billions and the box outputs the next word [S] |
| genai.next-token-prediction | An LLM predicts the next token | B | genai.what-is-llm | yes | (F) How does an LLM generate text? (F) Is an LLM just autocomplete? | — | A sentence grows one token at a time as a probability bar chart of candidates is sampled at each step [M] |
| genai.foundation-models | Foundation models, open vs closed models | B | genai.what-is-llm | yes | (F) What is a foundation model? (F) Open-weight vs API-only model? | — | One big base model with arrows branching into chat, code, translation, image captions; open-weight vs API door [S] |
| genai.llm-use-cases | What LLMs are good and bad at | B | genai.what-is-llm | yes | (F) Name three tasks LLMs are good at and three they are bad at. (F) Why do LLMs fail at long arithmetic? | — | Two columns of task cards (summarise, draft, translate vs exact arithmetic, live facts) sliding into good/bad piles [S] |
| genai.llm-math-reasoning-limits | Weak spots: arithmetic, counting, planning | I | genai.next-token-prediction | yes | (F) Why do LLMs fail at long arithmetic? (M) How do tools fix it? | — | A long multiplication where the model predicts digits that look right but drift; a calculator tool call fixes it [S] |

### M2 Tokens and text
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| genai.token | What is a token | B | genai.what-is-llm | yes | (F) What is a token? (F) Is a token the same as a word? | — | A sentence chopped into coloured chunks that are not always whole words [S] |
| genai.tokenization | Tokenization: text to token ids | B | genai.token | yes | (F) What is tokenization and why is it needed? | — | Text splits into tokens that map to id numbers in a lookup table [S] |
| genai.subword-bpe | Subword tokenization, BPE and vocabulary | I | genai.tokenization | yes | (F) Why subwords instead of whole words? (M) How does BPE build its vocabulary? (F) What happens to a word the tokenizer never saw? | — | Frequent letter pairs merge step by step into a growing vocabulary; an unseen word breaks into known pieces [M] |
| genai.vocabulary | Vocabulary and out-of-vocabulary text | I | genai.subword-bpe | yes | (F) What happens with a word the tokenizer has never seen? (M) How big is a vocabulary and why? | — | A fixed vocabulary table with an unseen word decomposed into subword pieces or bytes instead of an unknown marker [S] |
| genai.tokenizer-quirks | Why tokenization explains odd LLM failures | I | genai.subword-bpe | yes | (F) Why can an LLM miscount the letters in "strawberry"? | — | "strawberry" shown as two tokens so letter counting fails; spaces and capitals change token splits [S] |
| genai.token-costs | Tokens, pricing and counting | B | genai.token | yes | (F) Why are API calls priced per token? (M) Why do non-English texts cost more tokens? | — | A cost meter ticks per input and output token; the same sentence in English vs another language uses more tokens [S] |

### M3 Embeddings
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| genai.embedding | What is an embedding | B | genai.token, ml.vectors-and-dot-product | yes | (F) What is an embedding? (F) Why represent meaning as numbers? (F) Embedding vs one-hot? | — | Words become short number lists placed as points on a map [S] |
| genai.embedding-space | Embedding space: similar meaning is nearby | B | genai.embedding | yes | (F) What does "close in embedding space" mean? (F) Name uses of embeddings besides RAG. | — | A 2D map where related words cluster; a query point finds its nearest neighbours [M] |
| genai.embedding-uses | What embeddings are used for | B | genai.embedding-space | yes | (F) Name uses of embeddings besides RAG. | — | One embedding map reused for search, clustering, recommendations and duplicate detection, each highlighted in turn [S] |
| genai.cosine-similarity | Cosine similarity and distance metrics | B | genai.embedding-space, ml.vectors-and-dot-product | yes | (F) Cosine similarity vs Euclidean distance? (M) Why normalize vectors? | — | Two arrows with the angle between them; smaller angle lights a higher score, length ignored [S] |
| genai.contextual-embedding | Static vs contextual embeddings | I | genai.embedding, ml.word-embeddings | yes | (F) How can the word "bank" get different vectors? (M) Word2Vec vs transformer embeddings? | — | The word "bank" in two sentences gets different vectors that move toward river or money neighbours [M] |
| genai.sentence-embedding-models | Text embedding models and dimensions | I | genai.embedding-space | yes | (F) How do you embed a whole paragraph? (F) What does 1536 dimensions mean? (F) Embedding model vs chat model? | — | A paragraph passes through an embedding model and emerges as one vector near similar paragraphs [S] |
| genai.embedding-dimensions | Embedding dimensions and model choice | I | genai.sentence-embedding-models | yes | (F) What does 1536 dimensions mean? (M) What is the trade-off of larger dimensions? | — | The same points in 2, 8 and 1536 dimensions: more dimensions separate meanings finer but cost more storage and search time [S] |
| genai.embedding-finetuning-contrastive | Fine-tuning embeddings with contrastive learning | A | genai.sentence-embedding-models, genai.embedding-dimensions | yes | (M) When would you fine-tune an embedding model? (S) What are hard negatives? | — | Matching pairs pulled together and mismatched pairs pushed apart in the space over training steps [M] |

### M4 Attention and the transformer
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| genai.rnn-limits | Why sequences needed something better than RNNs | I | ml.rnn, ml.seq2seq-attention-intro | yes | (F) Why did transformers replace RNNs/LSTMs? (M) What is the bottleneck? | — | An RNN squeezing a long sentence into one memory slot that fades, versus every word staying available to look at [M] |
| genai.attention-intuition | Attention: looking at the relevant words | B | genai.embedding, ml.layers-mlp | yes | (F) What is attention in simple words? (M) Why did transformers replace RNNs/LSTMs? | — | In "the cat sat because it was tired" the word "it" draws highlighted lines to the words that matter [M] |
| genai.self-attention | Self-attention | I | genai.attention-intuition, ml.seq2seq-attention-intro | yes | (F) What is self-attention? (F) What does each token attend to? | — | Each word in a sentence scores every other word and builds a new blended representation from the weights [M] |
| genai.query-key-value | Queries, keys and values | I | genai.self-attention | yes | (F) What are Q, K and V in plain words? (S) Why divide by sqrt(d)? | — | A search analogy: a query token matches against keys, and the matching values are blended by weight [M] |
| genai.multi-head-attention | Multi-head attention | I | genai.query-key-value | yes | (F) Why use multiple attention heads? | — | Several attention heatmaps over the same sentence each tracking a different relation, then concatenated [M] |
| genai.positional-encoding | Positional encoding | I | genai.self-attention | yes | (F) Why does a transformer need position information? | — | The same words in two orders get identical vectors until position patterns (waves) are added [S] |
| genai.rope-positional | Rotary position embeddings and long context | A | genai.positional-encoding | yes | (M) What is RoPE? (S) Why do models struggle beyond their trained length? | — | Query and key vectors rotated by an angle proportional to position, so their dot product depends on relative distance [M] |
| genai.feed-forward-residual-norm | Feed-forward layers, residuals and layer norm | I | genai.multi-head-attention, ml.layer-norm, ml.resnet-skip | yes | (F) What is a residual connection for? (M) What does the feed-forward layer do in a block? | — | A token vector flows through a feed-forward network while a shortcut adds the input back and a norm step rescales [M] |
| genai.transformer-block | The transformer block and stacking layers | I | genai.feed-forward-residual-norm | yes | (F) Walk through one forward pass of a transformer. | — | Attention then feed-forward blocks stack in layers, each refining token vectors [M] |
| genai.causal-mask | Causal masking: no peeking ahead | I | genai.self-attention | yes | (F) Why mask future tokens when training a GPT? | — | An attention grid with the upper triangle blacked out so each token sees only earlier ones [S] |
| genai.encoder-decoder-types | Encoder-only, decoder-only, encoder-decoder (and cross-attention) | I | genai.transformer-block | yes | (F) BERT vs GPT? (M) When use an encoder-decoder such as T5? (S) What is cross-attention? | — | Three architectures drawn as diagrams (BERT fills blanks, GPT continues, T5 translates) with sample tasks [M] |
| genai.cross-attention | Cross-attention | A | genai.encoder-decoder-types | yes | (M) What is cross-attention and where is it used? (S) How does it differ from self-attention? | — | A decoder token sends queries to encoder outputs and highlights the source words it is translating [M] |
| genai.attention-cost | Attention cost grows with length | I | genai.self-attention | yes | (F) Why is long input expensive for a transformer? (M) Why is attention quadratic in sequence length? | — | An n-by-n grid that quadruples when the sentence length doubles, with a memory bar growing [S] |
| genai.flash-attention | FlashAttention intuition | A | genai.attention-cost | yes | (M) Why is FlashAttention faster although it computes the same result? (S) What is the memory hierarchy bottleneck? | — | A big attention matrix computed in small tiles that stay in fast on-chip memory instead of repeatedly going to slow memory [M] |
| genai.parameter-count-scaling | Parameters, data and scaling laws | I | genai.what-is-llm | yes | (F) What does "7B model" mean? (M) What are scaling laws? | — | A "7B" label expands into a bar of weights; loss falls smoothly as model, data and compute grow on a log plot [S] |
| genai.compute-optimal-scaling | Compute-optimal scaling (Chinchilla idea) | A | genai.parameter-count-scaling | yes | (M) Is a bigger model always better for a fixed budget? (S) What does compute-optimal mean? | — | A fixed compute budget split between model size and tokens; the curve shows an optimal balance and over-large undertrained models [M] |
| genai.logits-softmax | Logits and softmax | I | genai.next-token-prediction, ml.softmax-regression | yes | (F) What does softmax do? (M) What are logits? | — | Raw score bars for candidate tokens turn into probabilities summing to 1 [S] |
| genai.mixture-of-experts | Mixture of experts | A | genai.feed-forward-residual-norm | yes | (S) How does an MoE model use fewer active parameters per token? | — | A router sends each token to 2 of 8 expert blocks while the rest stay dark, showing active vs total parameters [M] |

### M5 How LLMs are trained
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| genai.training-stages-overview | The three stages: pretrain, instruct, align | B | genai.what-is-llm | yes | (F) How is a ChatGPT-style model trained end to end? | — | A pipeline: raw web text, pretrained base, instruction tuned, preference aligned, each stage changing the answer to one question [M] |
| genai.pretraining | Pretraining on next-token prediction | B | genai.next-token-prediction, ml.loss-function, ml.gradient-descent, ml.backpropagation | yes | (F) What is pretraining? (F) How does the model learn from a wrong prediction? | — | Next-token prediction on web text: a wrong guess produces a loss, and weights nudge [M] |
| genai.training-loss-gradient | Training loss and gradient descent for LLMs | I | genai.pretraining, ml.gradient-descent, ml.backpropagation | yes | (F) How does a model learn from a wrong prediction? (M) What is cross-entropy over a vocabulary? | — | Predicted token distribution vs the true next token; the cross-entropy loss and the gradient arrows on weights [M] |
| genai.pretraining-data | Pretraining data and its problems | I | genai.pretraining | yes | (F) Where does training data come from? (M) Why does data quality matter? | — | A funnel from raw web crawl through dedupe and quality filters into a training mix, with noisy bits removed [S] |
| genai.instruction-tuning | Supervised fine-tuning for instructions | B | genai.pretraining | yes | (F) Base model vs instruction-tuned model? | — | Before/after: the base model rambles on, while the tuned model answers the instruction following example pairs [S] |
| genai.rlhf | RLHF: learning from human preferences | I | genai.instruction-tuning | yes | (F) What is RLHF and why use it? (M) Role of the reward model? | — | Humans rank two answers, a reward model learns the ranking, and the policy shifts toward high-reward outputs [M] |
| genai.reward-model | Reward model and preference data | I | genai.rlhf | yes | (F) What is a reward model? (M) How is it trained from rankings? | — | Pairs of answers with a human preference go in; the model learns to score the preferred answer higher [M] |
| genai.ppo-in-rlhf | Policy optimisation step (PPO) and the KL penalty | A | genai.reward-model, ml.policy-gradient | yes | (M) What does PPO do in RLHF? (S) Why a KL penalty against the base model, and what is reward hacking? | — | The policy generates an answer, the reward model scores it, and a KL leash keeps the policy near the original model [M] |
| genai.rlaif-constitutional | AI feedback and constitutional training | A | genai.rlhf | yes | (M) What is RLAIF? (S) How does a written constitution replace human labels? | — | A written set of principles lets an AI critique and revise answers, producing preference labels without human raters [M] |
| genai.synthetic-data | Synthetic training data | A | genai.instruction-tuning | yes | (M) Why train on model-generated data? (S) What is model collapse? | — | A strong model generates training examples, a filter keeps the good ones, a loop shows quality drift if unfiltered [M] |
| genai.dpo | Direct preference optimisation (DPO) | I | genai.rlhf | yes | (F) How is DPO simpler than RLHF? (M) DPO vs RLHF? | — | Preference pairs directly increase the chosen answer probability and decrease the rejected one with no reward-model stage [M] |
| genai.alignment | Alignment: helpful, honest, harmless | B | genai.rlhf | yes | (F) What is model alignment? | — | The same risky request answered before alignment vs after, with helpful/honest/harmless as three dials [S] |
| genai.distillation | Knowledge distillation | I | genai.pretraining | yes | (F) What is distillation and why do it? | — | A big teacher model labels examples with soft probabilities that a small student learns to match [M] |

### M6 Fine-tuning and adaptation
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| genai.fine-tuning | What is fine-tuning | B | genai.pretraining, ml.transfer-learning | yes | (F) What is fine-tuning? (F) Fine-tuning vs training from scratch? | — | A pretrained model continues training on a small domain dataset and its answers specialise [S] |
| genai.full-vs-peft | Full fine-tuning vs parameter-efficient (PEFT) | I | genai.fine-tuning | yes | (F) Why not update all weights? (M) What does PEFT save? | — | All weights glowing and updated vs most frozen and a few small trainable parts, with memory bars compared [S] |
| genai.lora | LoRA and parameter-efficient fine-tuning | I | genai.fine-tuning | yes | (F) Why not update all the weights? (F) What is LoRA and why is it cheap? (M) What is "rank"? | — | A big frozen weight matrix with two small low-rank matrices beside it whose product is added [M] |
| genai.prompt-tuning-adapters | Prompt tuning and adapters | A | genai.lora | yes | (M) Adapters vs LoRA? (S) Prefix tuning vs prompt tuning? | — | Trainable soft prompt vectors prepended to the input vs a tiny adapter layer inserted in each block [S] |
| genai.finetune-data-prep | Preparing fine-tuning data | I | genai.instruction-tuning | yes | (F) What kind and how much data do you need to fine-tune? | — | Messy raw examples cleaned into instruction-response pairs, with a quality vs quantity slider [S] |
| genai.finetune-pitfalls | Fine-tuning pitfalls and catastrophic forgetting | I | genai.fine-tuning, ml.overfitting | yes | (F) Why can fine-tuning make a model worse? (M) What is catastrophic forgetting? | — | Fine-tuning score on the new task rises while an old skill meter falls, and overfitting shows on a small dataset [S] |
| genai.catastrophic-forgetting | Catastrophic forgetting | I | genai.finetune-pitfalls, ml.overfitting | yes | (F) What is catastrophic forgetting? (M) How do you avoid it? | — | Old knowledge dots fade as new-task training overwrites shared weights; mixing old data or LoRA keeps them [S] |

### M7 Using an LLM
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| genai.chat-roles | System, user and assistant messages | B | genai.what-is-llm | yes | (F) What is a system prompt? (F) Does the model remember earlier chats? | — | A message stack of system, user and assistant bubbles assembled into one prompt [S] |
| genai.llm-api-call | Anatomy of an LLM API call (max tokens, stop sequences) | B | genai.chat-roles | yes | (F) What parameters does a chat completion take? (F) What is a stop sequence? | — | A request JSON with model, messages, max_tokens and stop sequences, and the response cutting at the stop [S] |
| genai.max-tokens-stop | Max tokens, stop sequences and penalties | I | genai.llm-api-call | yes | (F) What is a stop sequence? (M) Frequency vs presence penalty? | — | Generation stops early at a max-token limit or when a stop sequence appears; penalties down-weight repeated words [S] |
| genai.context-window | Context window | B | genai.token | yes | (F) What is a context window? (F) What happens when you exceed it? | — | A fixed-size window sliding over a long text; older tokens fall out of view [S] |
| genai.stateless-conversation | Statelessness and conversation history | B | genai.context-window, genai.chat-roles | yes | (F) How does a chatbot "remember"? | — | Each turn re-sends the full history as the model remembers nothing between calls [S] |
| genai.long-context-limits | Long context and "lost in the middle" | I | genai.context-window | yes | (F) Is a bigger context window always better? | — | A long document with facts at the start, middle and end; recall dips in the middle [S] |
| genai.context-management | Managing conversation context: truncate, summarise, retrieve | I | genai.stateless-conversation, genai.long-context-limits | yes | (F) What do you do when a chat exceeds the context window? (M) Summarise vs sliding window? | — | A growing chat history trimmed, summarised or retrieved to stay inside the window [M] |
| genai.decoding-greedy-sampling | Greedy decoding vs sampling (and beam search) | B | genai.logits-softmax | yes | (F) Greedy vs sampling? (S) Why do chat models rarely use beam search? | — | The same probability bars: greedy always picks the tallest, sampling rolls weighted dice [S] |
| genai.beam-search | Beam search | A | genai.decoding-greedy-sampling | yes | (M) What is beam search? (S) Why do chat models rarely use it? | — | A tree of partial sentences keeping the top-k scoring branches at each step [M] |
| genai.temperature | Temperature (and why outputs vary run to run) | B | genai.decoding-greedy-sampling | yes | (F) What does temperature do? (F) Temperature 0 vs 1? (M) Does temperature 0 guarantee identical output? | — | The probability bars sharpen at low temperature and flatten at high temperature as a slider moves [M] |
| genai.determinism | Why outputs differ run to run | I | genai.temperature | yes | (F) Why does the same prompt give different answers? (M) Does temperature 0 guarantee identical output? | — | Two runs of the same prompt diverging at a sampled token; seed and temperature 0 narrow but do not always remove the gap [S] |
| genai.top-k-top-p | Top-k and top-p (nucleus) sampling | B | genai.temperature | yes | (F) Top-k vs top-p? (M) Temperature vs top-p? | — | Sorted probability bars with a cut line: top-k keeps a fixed count, top-p keeps until cumulative mass hits p [M] |
| genai.structured-output | JSON mode and structured outputs | I | genai.llm-api-call | yes | (F) How do you get reliable JSON from an LLM? | — | Free-text reply vs schema-constrained JSON that parses cleanly and validates [S] |
| genai.constrained-decoding | Constrained decoding for guaranteed formats | A | genai.structured-output, genai.logits-softmax | yes | (M) How can you guarantee valid JSON? (S) How does grammar masking work at the token level? | — | At each step the invalid tokens are masked out by a grammar so only schema-valid tokens can be sampled [M] |
| genai.streaming | Streaming responses | I | genai.llm-api-call | yes | (F) Why stream tokens to the user? | — | Tokens appear one by one in the UI vs a long wait followed by a full answer [S] |

### M8 Prompting
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| genai.prompt | What is a prompt and prompt engineering | B | genai.chat-roles | yes | (F) What is prompt engineering? | — | A prompt box where adding instruction, context and format visibly improves the answer [S] |
| genai.role-prompting | Role and persona prompting | B | genai.prompt | yes | (F) Does "act as an expert" help? (F) When is a persona useful? | — | The same question with and without "you are a tax auditor", showing tone shifts but no new knowledge [S] |
| genai.prompt-templates | Prompt templates and variables | B | genai.prompt | yes | (F) Why use templates rather than f-strings scattered in code? | — | A template with {variables} filled from different inputs into many prompts [S] |
| genai.zero-few-shot | Zero-shot and few-shot prompting | B | genai.prompt | yes | (F) Zero-shot vs few-shot? | — | A task asked with no examples, then with two examples that fix the output format [S] |
| genai.in-context-learning | In-context learning | I | genai.zero-few-shot | yes | (F) How can a model learn from examples without updating weights? | — | Examples in the prompt shift the answer while a counter shows the weights never change [S] |
| genai.prompt-structure | Clear instructions, role, context, format and templates | B | genai.prompt | yes | (F) What makes a good prompt? (F) Does "act as an expert" help? (F) Why use prompt templates? | — | A prompt assembled from labelled blocks (role, task, context, format) that gets reused as a template [S] |
| genai.chain-of-thought | Chain-of-thought prompting | I | genai.zero-few-shot | yes | (F) What is chain of thought and why does it help? | — | A math word problem answered directly (wrong) vs with step-by-step reasoning (right) [M] |
| genai.self-consistency | Self-consistency and sampling several answers | A | genai.chain-of-thought, genai.temperature | yes | (M) How does self-consistency improve answers? (S) Cost trade-off? | — | Several sampled reasoning paths reach answers and a majority vote picks the final one [M] |
| genai.prompt-chaining | Prompt chaining and task decomposition | I | genai.prompt-structure | yes | (F) Why split a task over several prompts? | — | One big task split into a pipeline of small prompts whose outputs feed the next [S] |
| genai.prompt-iteration | Iterating and testing prompts | I | genai.prompt-structure | yes | (F) How do you know a prompt change is better? | — | A prompt edited, run on a test set, and scored in a before/after table [S] |

### M9 Limits and hallucination
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| genai.hallucination | What is hallucination | B | genai.next-token-prediction | yes | (F) What is hallucination? (F) Why does an LLM hallucinate? | — | A confident answer with a fabricated citation highlighted, beside the true facts the model lacks [M] |
| genai.reduce-hallucination | Reducing hallucination and grounding | I | genai.hallucination | yes | (F) How do you reduce hallucinations? (M) Does lower temperature fix it? | — | Ungrounded answer vs one that is given sources and told to say "I don't know" [S] |
| genai.grounding | Grounding and citing sources | I | genai.hallucination | yes | (F) What is grounding? (M) How do you make the model cite sources? | — | Answer sentences each linked by a line to a supporting source passage [S] |
| genai.confidence-calibration | Confidence and calibration of LLMs | A | genai.hallucination, ml.calibration | yes | (M) Are token probabilities a reliable confidence signal? (S) How do you detect likely hallucinations? | — | A reliability plot of token-probability confidence vs actual correctness showing over-confidence [M] |
| genai.knowledge-cutoff | Knowledge cutoff and stale knowledge | B | genai.pretraining | yes | (F) Why does a model not know today's news? | — | A timeline with the model's training cut-off and a question about an event after it [S] |
| genai.llm-bias | Bias in LLM outputs | I | genai.pretraining-data | yes | (F) Where does model bias come from? | — | Same prompt with a changed name or gender shifts the output; data sources feeding the skew [S] |

### M10 Retrieval-augmented generation (RAG)
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| genai.what-is-rag | What is RAG | B | genai.embedding, genai.context-window | yes | (F) What is RAG and why use it? | — | A question first fetches documents, which are pasted into the prompt before the model answers [M] |
| genai.rag-pipeline | The RAG pipeline: index, retrieve, generate | B | genai.what-is-rag | yes | (F) Walk through a RAG pipeline. (F) How do you ingest PDFs and web pages? | — | Documents are loaded, chunked, embedded and stored (index); a query is embedded, matched, and the context generates an answer [L] |
| genai.document-loading | Loading and cleaning documents | B | genai.rag-pipeline | yes | (F) How do you ingest PDFs and web pages? (M) What breaks with tables? | — | PDFs and web pages turned into clean text, with headers, footers and tables handled [S] |
| genai.chunking | Chunking, overlap and strategies | B | genai.rag-pipeline | yes | (F) What is chunking and why? (F) Why overlap chunks? (M) How do you pick chunk size? | — | A long document cut into chunks; too small loses context, too large dilutes the match [M] |
| genai.chunk-overlap-strategies | Overlap and chunking strategies | I | genai.chunking | yes | (F) Why overlap chunks? (M) Fixed-size vs semantic chunking? | — | Fixed-size, sentence and semantic chunk boundaries compared with overlap preserving a cut-off sentence [S] |
| genai.advanced-chunking | Parent-document retrieval and contextual chunks | A | genai.chunk-overlap-strategies | yes | (M) Small chunks to retrieve, big chunks to read: how? (S) What is contextual retrieval? | — | A small chunk retrieved and expanded to its parent section, with a context blurb prepended to each chunk [M] |
| genai.vector-database | Vector databases | B | genai.embedding-space | yes | (F) What is a vector DB and why not plain SQL? | — | Embeddings stored with ids and metadata in an index that returns neighbours quickly [S] |
| genai.vector-search | Vector similarity search and top-k | B | genai.vector-database, genai.cosine-similarity | yes | (F) How does semantic search work? | — | A query vector finds the top-k nearest stored vectors, highlighted in the space [M] |
| genai.ann-hnsw | Approximate nearest neighbour (HNSW, IVF) | I | genai.vector-search | yes | (F) Why not compare the query to every vector? (M) Exact vs approximate search? (S) How does HNSW work? | — | A layered graph where the search hops from coarse top layers down to the neighbourhood of the answer [M] |
| genai.keyword-vs-semantic-search | Keyword (BM25) vs semantic search | I | genai.vector-search | yes | (F) Keyword vs semantic search? | — | Query "car" finds exact word matches in keyword search but also "automobile" in semantic search [S] |
| genai.hybrid-search | Hybrid search | I | genai.keyword-vs-semantic-search | yes | (F) Why combine keyword and vector search? | — | Keyword and vector result lists merged by rank fusion into one better list [M] |
| genai.reranking | Reranking | I | genai.vector-search | yes | (F) What is a reranker and why add one? (S) Bi-encoder vs cross-encoder? | — | Top-50 candidates re-scored by a more accurate model and reordered to top-5 [M] |
| genai.metadata-filtering | Metadata filtering | I | genai.vector-database | yes | (F) How do you restrict retrieval by user, date or source? | — | A filter by user, date or source narrows the candidate set before similarity search [S] |
| genai.query-rewriting | Query rewriting, multi-query and HyDE | I | genai.rag-pipeline | yes | (F) Why rewrite the user's question before retrieval? | — | A vague user question rewritten into several focused queries (or a fake answer for HyDE) that retrieve more [M] |
| genai.rag-prompt-assembly | Building the prompt from retrieved context | B | genai.rag-pipeline | yes | (F) How do you tell the model to use only the given context? | — | Retrieved passages slotted into a prompt template with "answer only from the context" [S] |
| genai.rag-failure-modes | Why RAG fails | I | genai.rag-pipeline | yes | (F) The answer is wrong: is retrieval or generation at fault? | — | Pipeline stages each lit red in turn: bad chunk, missed retrieval, ignored context, with the symptom for each [M] |
| genai.retrieval-metrics | Retrieval metrics: recall@k and MRR | I | genai.vector-search, ml.precision-recall | yes | (F) How do you measure whether retrieval works? (M) Recall@k vs precision@k? | — | A ranked retrieval list with gold documents marked, computing recall@k and MRR as k changes [M] |
| genai.graph-rag | Graph RAG and structured retrieval | A | genai.rag-pipeline | yes | (M) When does a knowledge graph beat vector search? (S) How is the graph built? | — | Entities and relations extracted into a graph; a multi-hop question follows edges where vector search would stall [M] |
| genai.rag-freshness-security | Index freshness and access control | A | genai.metadata-filtering | yes | (M) How do you keep an index fresh? (S) How do you enforce per-user permissions in retrieval? | — | A document updated at the source triggers re-indexing, and a user query is filtered by their permissions [M] |
| genai.prompt-vs-rag-vs-finetune | Prompting vs RAG vs fine-tuning | B | genai.what-is-rag, genai.fine-tuning | yes | (F) RAG vs fine-tuning: difference and when to choose each? (F) Which gives a model new company knowledge? | — | Three paths for adding knowledge or behaviour compared on cost, freshness and effort, a decision tree for each need [M] |

### M11 Agents and tool use
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| genai.what-is-agent | What is an LLM agent | B | genai.what-is-llm | yes | (F) What is an agent? (F) Agent vs chatbot vs workflow? | — | A chatbot answers once; an agent loops planning and acting with tools toward a goal [S] |
| genai.function-calling | Function calling / tool use | B | genai.structured-output, genai.what-is-agent | yes | (F) How does an LLM call a tool? | — | The model outputs a JSON tool request, the app runs the function, and the result returns for the final answer [M] |
| genai.agent-loop | The agent loop: think, act, observe | B | genai.function-calling | yes | (F) Describe the agent loop. | — | A cycle think, act, observe repeating until the goal is met or a step limit hits [M] |
| genai.human-in-the-loop | Human-in-the-loop and permissions | I | genai.agent-loop | yes | (F) Which agent actions need human approval? (M) How do you design approval gates? | — | An agent pauses on a risky action and waits for a human approve or reject [S] |
| genai.react-pattern | ReAct pattern | I | genai.agent-loop, genai.chain-of-thought | yes | (F) What is ReAct? | — | Thought, action and observation lines alternating in a transcript solving a question [M] |
| genai.planning | Planning and task decomposition | I | genai.agent-loop | yes | (F) How does an agent plan a multi-step task? | — | A goal broken into an ordered task list that is ticked off and re-planned after a failure [M] |
| genai.agent-memory | Short-term and long-term memory | I | genai.agent-loop, genai.vector-database | yes | (F) What kinds of memory can an agent have? | — | Short-term scratchpad vs long-term vector store, with facts written and later recalled [M] |
| genai.workflow-vs-agent | Fixed workflows vs autonomous agents | I | genai.what-is-agent | yes | (F) When would you prefer a fixed workflow over an agent? | — | A fixed flowchart vs an open-ended loop, compared on predictability and flexibility [S] |
| genai.mcp | Model Context Protocol (MCP) | I | genai.function-calling | yes | (F) What is MCP and what problem does it solve? | — | An app and many tools connected through one standard plug instead of custom wiring for each pair [M] |
| genai.multi-agent | Multi-agent systems | I | genai.agent-loop | yes | (F) Why would you use several agents? (S) Failure modes? | — | A manager agent delegating subtasks to specialist agents and merging their results [M] |
| genai.agent-frameworks | Orchestration frameworks (LangChain-style) | I | genai.agent-loop | yes | (F) What do frameworks like LangChain provide? (M) What are the downsides? | — | Hand-written loop code vs a framework providing loops, memory and tool wiring, with the added abstraction layers shown [S] |
| genai.agent-failures | Why agents fail, human approval and limiting damage | I | genai.agent-loop | yes | (F) An agent loops or runs up cost: how do you guard against it? (M) Which actions need human approval? | — | An agent stuck in a loop with a cost meter rising; step limits, budgets and approval gates stop it [M] |
| genai.agentic-rag | Agentic RAG | A | genai.rag-pipeline, genai.agent-loop | yes | (M) RAG vs agentic RAG? (S) When is iterative retrieval worth the latency? | — | An agent decides when to search, reads results, reformulates and searches again before answering [M] |
| genai.computer-use-agents | Computer-use and browser agents | A | genai.function-calling, genai.agent-loop | yes | (M) How does an agent operate a GUI? (S) What are the risks? | — | A screenshot goes in, the model returns a click or keystroke, the screen changes and the loop repeats [M] |

### M12 Evaluation
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| genai.llm-eval-basics | Why evaluating LLMs is hard | B | genai.what-is-llm | yes | (F) How would you evaluate an LLM app? (F) When is human evaluation needed? | — | A grid of the same questions answered by two model versions, to be graded by humans or metrics [S] |
| genai.eval-dataset | Building a golden evaluation set and regression tests | I | genai.llm-eval-basics, ml.train-test-split | yes | (F) How do you build a test set for a chatbot? (M) How do you catch a prompt change breaking things? | — | A golden set of inputs with expected answers run after every prompt change like a regression test [M] |
| genai.classic-llm-metrics | Perplexity, BLEU/ROUGE and public benchmarks | I | genai.llm-eval-basics, genai.pretraining | yes | (F) What is perplexity? (F) What does ROUGE measure? (F) Why not trust benchmark scores alone? | — | Reference and generated sentences with overlap counted (ROUGE) and a perplexity score on held-out text [S] |
| genai.perplexity | Perplexity | I | genai.pretraining, genai.llm-eval-basics | yes | (F) What is perplexity? (M) Why is it not enough? | — | A model assigns probability to each next word of a sentence; a smooth average gives perplexity that drops as the model improves [S] |
| genai.overlap-metrics | BLEU, ROUGE and why they fall short | I | genai.llm-eval-basics | yes | (F) What does ROUGE measure? (M) Why do overlap metrics fail on paraphrases? | — | A paraphrase scores low on word overlap although the meaning is the same [S] |
| genai.benchmarks | Public benchmarks and contamination | I | genai.llm-eval-basics | yes | (F) Why not trust benchmark scores alone? (M) What is data contamination? | — | A leaderboard where a model scores high because test questions leaked into training data [S] |
| genai.human-eval | Human evaluation and annotation | I | genai.llm-eval-basics | yes | (F) When is human evaluation needed? (M) How do you measure rater agreement? | — | Human raters compare two outputs with a rubric, with agreement between raters shown [S] |
| genai.llm-as-judge | LLM-as-judge | I | genai.llm-eval-basics | yes | (F) What is LLM-as-a-judge? (M) What are its biases? | — | A judge model grades two answers against a rubric and shows position and length bias when answer order swaps [M] |
| genai.rag-metrics | RAG metrics: faithfulness, relevance, context precision/recall | I | genai.rag-failure-modes, genai.llm-eval-basics, ml.precision-recall | yes | (F) What metrics would you use for a RAG system? (M) Faithfulness vs answer relevance? | — | A RAG answer scored on faithfulness to context, answer relevance and context precision/recall [M] |
| genai.online-eval-regression | Regression tests, A/B tests and feedback in production | A | genai.eval-dataset, ml.ab-test-basics | yes | (M) How do you catch a prompt change breaking things? (S) Offline eval vs online A/B for LLM features? | — | A prompt change deployed to 10% of traffic with a metric dashboard and an automatic rollback [M] |
| genai.agent-eval | Evaluating agents | A | genai.agent-loop, genai.llm-eval-basics | yes | (M) How do you test a multi-step agent? (S) Trajectory vs outcome evaluation? | — | A multi-step agent trajectory scored for final success, tool-call correctness and step efficiency [M] |

### M13 Inference and serving
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| genai.inference-two-phases | Prefill and decode | I | genai.next-token-prediction | yes | (F) Why is generation sequential, one token at a time? | — | Prefill processes the whole prompt in parallel, then decode generates tokens one at a time [M] |
| genai.kv-cache | KV cache | I | genai.query-key-value, genai.inference-two-phases | yes | (F) What is the KV cache and what does it save? | — | Keys and values for past tokens stored so each new token only computes its own [M] |
| genai.gqa-mqa | Grouped-query and multi-query attention | A | genai.multi-head-attention, genai.kv-cache | yes | (M) How do MQA and GQA shrink the KV cache? (S) What is the quality trade-off? | — | Many query heads sharing fewer key-value heads, shrinking the KV cache bar [S] |
| genai.latency-throughput | Latency, time-to-first-token and throughput | I | genai.inference-two-phases | yes | (F) What is time-to-first-token? (F) Latency vs throughput? | — | A timeline marking time-to-first-token and tokens per second, and many requests sharing the GPU [S] |
| genai.batching | Batching requests | A | genai.latency-throughput | yes | (M) Static vs continuous batching? (S) Why does batching raise throughput but hurt latency? | — | Static batches waiting for the slowest request vs continuous batching swapping finished requests for new ones [M] |
| genai.paged-attention | Paged KV cache (PagedAttention) | A | genai.kv-cache, genai.batching | yes | (M) Why does the KV cache waste memory? (S) How does paging fix fragmentation? | — | KV cache split into fixed pages allocated on demand like virtual memory, removing wasted gaps [M] |
| genai.speculative-decoding | Speculative decoding | A | genai.inference-two-phases, genai.latency-throughput | yes | (M) How does speculative decoding speed things up? (S) Why is the output identical to the big model? | — | A small draft model proposes several tokens, the big model verifies them in one pass and keeps the accepted prefix [M] |
| genai.quantization | Quantization | I | genai.parameter-count-scaling | yes | (F) What is quantization and what is its trade-off? | — | Weights rounded from 16-bit to 8 or 4-bit buckets; memory shrinks and a small quality loss appears [M] |
| genai.qlora | QLoRA | A | genai.lora, genai.quantization | yes | (M) LoRA vs QLoRA? (S) What is stored in 4-bit and what is trained? | — | The frozen base weights stored in 4-bit while small LoRA matrices train in higher precision, memory bars compared [M] |
| genai.gpu-memory | Why models need GPU memory | I | genai.parameter-count-scaling, ml.gpu-and-frameworks | yes | (F) How much memory does a 7B model need? | — | A memory bar split into weights, KV cache and activations for a 7B model [S] |
| genai.model-parallel-serving | Serving models too big for one GPU | A | genai.gpu-memory, ml.distributed-training | yes | (M) How do you serve a 70B model? (S) Tensor vs pipeline parallelism? | — | A model too big for one GPU split across several (layers or tensor shards) passing activations [M] |
| genai.prompt-caching | Prompt (prefix) caching | I | genai.kv-cache | yes | (F) How can you cut cost for repeated long prompts? | — | A repeated long prefix computed once and reused for later requests, cutting time and cost [S] |
| genai.serving-options | Hosted API vs self-hosting | I | genai.foundation-models | yes | (F) API vs self-host: trade-offs? | — | Hosted API vs self-hosted GPU compared on cost, control, privacy and ops effort at different volumes [S] |
| genai.model-selection | Choosing a model size and capability | I | genai.token-costs, genai.parameter-count-scaling | yes | (F) Small vs large model for a given task? | — | A small, medium and large model on a quality vs cost vs speed chart with tasks placed where each is enough [S] |

### M14 Safety and responsible use
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| genai.prompt-injection | Prompt injection | B | genai.chat-roles | yes | (F) What is prompt injection? (M) Direct vs indirect injection? | — | A document containing hidden "ignore previous instructions" text hijacks the assistant [M] |
| genai.jailbreaks | Jailbreaks | I | genai.alignment | yes | (F) What is a jailbreak? (F) Jailbreak vs prompt injection? | — | A refused request reworded in role-play form slips through, and a defence layer catches it [S] |
| genai.tool-safety | Least privilege for tools and agents | A | genai.prompt-injection, genai.function-calling | yes | (M) How do you limit damage from injected instructions? (S) What does a sandbox for agent tools look like? | — | An agent with narrow, read-only tool scopes vs broad credentials, showing the blast radius of an injected command [M] |
| genai.red-teaming | Red teaming | A | genai.jailbreaks, genai.llm-eval-basics | yes | (M) What is red teaming an LLM app? (S) Manual vs automated attack generation? | — | An attacker prompt list probes the app, failures logged and fixed in a loop [S] |
| genai.guardrails | Guardrails and content moderation | I | genai.llm-api-call | yes | (F) How do you add guardrails to an LLM app? | — | Input and output filters wrapped around the model block unsafe content and policy violations [M] |
| genai.privacy-pii-copyright | Privacy, PII, copyright and licensing | I | genai.pretraining-data | yes | (F) What are the risks of sending customer data to an API? (F) Who owns generated content? | — | Customer data in a prompt flowing to a third party, with redaction removing PII first [S] |
| genai.copyright-licensing | Copyright and licensing basics | I | genai.pretraining-data | yes | (F) Who owns generated content? (M) What are the licence risks of training data? | — | Training data sources with licence tags and a generated output compared against ownership rules [S] |
| genai.responsible-ai | Fairness, transparency, misuse | B | genai.llm-bias | yes | (F) What is responsible AI? | — | A checklist wheel of fairness, transparency, accountability, privacy and misuse each lit in turn [S] |

### M15 Beyond text
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| genai.multimodal | Multimodal models | B | genai.embedding | yes | (F) What is a multimodal model? (F) How does a voice assistant use an LLM? | — | Image, audio and text inputs converted into one shared representation and answered together [M] |
| genai.image-as-tokens | How images become tokens (vision transformer) | A | genai.multimodal, genai.transformer-block | yes | (M) How does a transformer read an image? (S) What is a patch embedding? | — | An image cut into patches that become a sequence of tokens fed to a transformer [M] |
| genai.speech-models | Speech-to-text and text-to-speech | I | genai.multimodal | yes | (F) How does a voice assistant use an LLM? (M) What is the latency challenge? | — | Speech becomes text (transcription), the LLM answers, and text becomes speech in a voice-assistant loop [S] |
| genai.diffusion | Diffusion models for images | I | genai.what-is-generative-ai | yes | (F) How does an image diffusion model work? (M) GAN vs diffusion? | — | Noise gradually denoised step by step into an image [M] |
| genai.text-to-image-prompting | Text-to-image conditioning | I | genai.diffusion | yes | (F) How does a text prompt steer an image? (M) What is guidance scale? | — | A text prompt embedding steers each denoising step, guidance scale slider changes how closely the image follows [S] |
| genai.gan-vae | GANs, VAEs and diffusion compared | I | ml.generative-vs-discriminative, ml.gans-intro, genai.diffusion | yes | (F) GAN vs diffusion? (M) Why did diffusion win for images? | — | GAN forger/detective, VAE encoder-decoder and diffusion denoising shown as three mini-diagrams [M] |
| genai.reasoning-models | Reasoning ("thinking") models | I | genai.chain-of-thought | yes | (F) What is a reasoning model and when would you use one? | — | A model spends hidden "thinking" tokens before answering a hard puzzle that a quick model gets wrong [S] |
| genai.reasoning-training | Training reasoning models with reinforcement | A | genai.reasoning-models, ml.policy-gradient | yes | (M) How are thinking models trained differently? (S) What is a verifiable reward? | — | A policy tries several reasoning chains on a verifiable problem and the chains that reach right answers are reinforced [M] |
| genai.test-time-compute | Test-time compute and best-of-n | A | genai.reasoning-models, genai.self-consistency | yes | (M) What is test-time compute? (S) Best-of-n with a verifier vs a longer chain of thought? | — | Accuracy rising as more samples or thinking tokens are spent on a question, with best-of-n and a verifier [M] |

### M16 Production LLM apps
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| genai.llm-app-architecture | Typical LLM app architecture (retries, rate limits, fallbacks) | B | genai.llm-api-call | yes | (F) Sketch a production chatbot architecture. (M) How do you handle rate limits and outages? | — | Client, backend, prompt builder, LLM API, retries, rate limiter and fallback model as a flow diagram with a request travelling through [M] |
| genai.model-routing-fallback | Routing, retries and fallbacks | A | genai.llm-app-architecture | yes | (M) How do you handle rate limits and outages? (S) How would you route between a small and a large model? | — | A router sends easy queries to a small model and hard ones to a large one; failure switches to a backup provider [M] |
| genai.response-caching | Response and semantic caching | I | genai.llm-app-architecture, genai.cosine-similarity | yes | (F) How can you cache LLM answers? | — | A repeated or near-identical question served from cache using exact match and embedding similarity [S] |
| genai.observability | Logging, tracing and monitoring | I | genai.llm-app-architecture | yes | (F) What do you log for an LLM app? | — | One request traced through retrieval, prompt and LLM call with latency, tokens and cost on each span [S] |
| genai.data-flywheel | The user feedback loop | A | genai.observability | yes | (M) How do you improve a deployed app from feedback? (S) What can go wrong with feedback data? | — | User thumbs and corrections feed back into eval sets and fine-tuning data in a cycle that improves the app [S] |
| genai.prompt-versioning | Versioning prompts and models | I | genai.prompt-structure, genai.llm-app-architecture | yes | (F) Why version prompts? | — | Prompt v1, v2, v3 with model versions pinned and a rollback switch [S] |
| genai.cost-optimisation | Cost optimisation | I | genai.token-costs, genai.prompt-caching, genai.model-selection | yes | (F) Name ways to cut LLM cost. | — | A cost bar shrinking as caching, a smaller model, shorter prompts and batching are applied one by one [S] |

## Questions-only items
IDs are `genai.q.<slug>`.
- genai.q.discriminative-vs-generative — Discriminative vs generative model, with an example of each.
- genai.q.ai-vs-ml-vs-dl — AI vs ML vs deep learning vs generative AI.
- genai.q.base-vs-instruct-model — Base model vs instruction-tuned (chat) model.
- genai.q.bert-vs-gpt — BERT vs GPT.
- genai.q.temperature-vs-top-p — Temperature vs top-p.
- genai.q.token-vs-word — Is a token a word? Give an example where they differ.
- genai.q.embedding-vs-one-hot — Embedding vs one-hot vector.
- genai.q.cosine-vs-euclidean — Cosine similarity vs Euclidean distance for embeddings.
- genai.q.context-window-vs-memory — Context window vs "memory": does an LLM remember previous conversations?
- genai.q.zero-vs-few-shot — Zero-shot vs few-shot vs fine-tuning for teaching a new format.
- genai.q.encoder-vs-decoder — Encoder vs decoder in a transformer.
- genai.q.bi-vs-cross-encoder — Bi-encoder vs cross-encoder in retrieval.
- genai.q.keyword-vs-vector-search — Keyword vs vector search, and why many systems use both.
- genai.q.prompt-injection-vs-jailbreak — Prompt injection vs jailbreak.
- genai.q.agent-vs-chatbot — Agent vs chatbot vs fixed workflow.
- genai.q.lora-vs-full-finetune — LoRA vs full fine-tuning (and QLoRA).
- genai.q.rlhf-vs-dpo — RLHF vs DPO.
- genai.q.hallucination-causes — Why do LLMs hallucinate; can you eliminate it?
- genai.q.quantization-tradeoff — What does quantization trade away?
- genai.q.open-vs-closed-models — Open-weight vs closed API models: when each?
- genai.q.precision-recall-retrieval — Precision vs recall in retrieval for RAG.
- genai.q.llm-vs-traditional-ml — When use an LLM vs a classic ML classifier?
- genai.q.parameters-vs-tokens — Model parameters vs tokens.
- genai.q.gan-vs-vae-vs-diffusion — GANs, VAEs and diffusion: how do they differ at a high level?
- genai.q.graph-rag — When would a knowledge graph beat vector retrieval?
- genai.q.red-teaming — What is red teaming an LLM app?
- genai.q.prompt-caching-vs-response-caching — Prompt caching vs response caching.

## Review notes
Draft had 163 concepts; final has 112 (cap 130). The brief asked for hard trims of M15/M16 and advanced training; M15 went 7 -> 3, M16 7 -> 5, M5 14 -> 8.

Cuts to advanced/senior-only (dropped entirely or folded into a question item): genai.ppo-in-rlhf, genai.rlaif-constitutional, genai.synthetic-data, genai.reasoning-training (folded into `genai.reasoning-models`), genai.qlora (folded into `genai.lora`), genai.prompt-tuning-adapters, genai.beam-search (folded into `genai.decoding-greedy-sampling`), genai.self-consistency, genai.speculative-decoding, genai.flash-attention, genai.batching, genai.image-as-tokens, genai.graph-rag, genai.rag-freshness-security, genai.agent-eval, genai.tool-safety (folded into `genai.agent-failures`), genai.confidence-calibration, genai.online-eval-regression (into `genai.eval-dataset`), genai.red-teaming (question), genai.model-routing-fallback (into `genai.llm-app-architecture`), genai.data-flywheel, genai.cross-attention (into `genai.encoder-decoder-types`).

Demoted to question-only (definition/comparison, no moving parts): genai.discriminative-vs-generative, genai.gan-vae, genai.text-to-image-prompting (into `genai.diffusion`), genai.speech-models (into `genai.multimodal`), genai.agent-frameworks, genai.embedding-uses.

Merges: neural-net-recap and rnn-limits (ml owns RNNs; explained inside `genai.attention-intuition`); `genai.rag-vs-finetuning` into `genai.prompt-vs-rag-vs-finetune` (duplicate); `genai.rag-eval-basics` + `genai.rag-metrics`; `genai.chunk-overlap-strategies` into `genai.chunking`; `genai.document-loading` into `genai.rag-pipeline`; `genai.vocabulary` + quirks (quirks kept separate, vocabulary into BPE); `genai.embedding-dimensions` + sentence models; `genai.determinism` into `genai.temperature`; `genai.max-tokens-stop` into `genai.llm-api-call`; role-prompting + prompt-templates into `genai.prompt-structure`; `genai.training-loss-gradient` into `genai.pretraining`; `genai.reward-model` into `genai.rlhf`; `genai.full-vs-peft` into `genai.lora`; `genai.catastrophic-forgetting` into `genai.finetune-pitfalls`; perplexity + BLEU/ROUGE + benchmarks into `genai.classic-llm-metrics`; human-eval into `genai.llm-eval-basics`; `genai.human-in-the-loop` into `genai.agent-failures`; `genai.llm-math-reasoning-limits` into `genai.llm-use-cases`; `genai.copyright-licensing` into `genai.privacy-pii-copyright`; `genai.model-size-selection` is `genai.model-selection`.

Boundary reconciliation: draft's assumed ml ids were replaced by real ids from `ml.final.md`: `ml.vectors` -> `ml.vectors-and-dot-product`, `ml.neural-network` -> `ml.layers-mlp`, `ml.classification` -> `ml.regression-vs-classification` (no longer needed), `ml.probability-basics` kept. Other ml ids used (all exist): ml.supervised-learning, ml.loss-function, ml.gradient-descent, ml.backpropagation, ml.overfitting, ml.train-test-split, ml.precision-recall, ml.softmax-regression, ml.word-embeddings, ml.layer-norm, ml.resnet-skip, ml.transfer-learning, ml.seq2seq-attention-intro, ml.gpu-and-frameworks.

Fresher fit: seeds rewritten so every B/I row carries an (F) question; senior-flavoured seeds (sqrt(d), HNSW internals, bi- vs cross-encoder, cross-attention) are kept only as (S)/(M) add-ons to a fresher entry question or in the A-level `genai.mixture-of-experts`. Checked the 30 most common fresher GenAI questions: LLM, token, context window, temperature/top-p, embedding, cosine similarity, vector DB, RAG, RAG vs fine-tuning, chunking, hallucination, prompt engineering, zero/few-shot, chain of thought, fine-tuning, LoRA, RLHF, transformer/attention, BERT vs GPT, agent, function calling, MCP, prompt injection, guardrails, evaluation, LLM-as-judge, quantization, KV cache, diffusion, system prompt: all covered.

Counts (script-verified): 112 concepts; B 45 / I 66 / A 1; anim yes 66 (59%), anim no 46. All prerequisites are acyclic, appear earlier in the list, and every `ml.*` prerequisite exists in `ml.final.md`. Note the A level is deliberately near-empty: senior content was cut rather than kept (the brief says fresher questions must dominate); restore A rows from the cut list on request.

## Override revision
Overrides applied: no cap, anim yes for every row, A tier rebuilt from the draft and cut list, size tags added.

Restored as concepts (merged, folded or demoted in review only to meet the cap or the 60% animation target): genai.neural-net-recap-for-llms, genai.llm-math-reasoning-limits, genai.vocabulary, genai.embedding-uses, genai.embedding-dimensions, genai.rnn-limits, genai.cross-attention, genai.training-loss-gradient, genai.reward-model, genai.full-vs-peft, genai.catastrophic-forgetting, genai.max-tokens-stop, genai.determinism, genai.role-prompting, genai.prompt-templates, genai.grounding, genai.document-loading, genai.chunk-overlap-strategies, genai.human-in-the-loop, genai.agent-frameworks, genai.perplexity, genai.overlap-metrics, genai.benchmarks, genai.human-eval, genai.copyright-licensing, genai.speech-models, genai.text-to-image-prompting, genai.gan-vae. The demoted `genai.discriminative-vs-generative` is not a second concept: its mechanism now lives in `ml.generative-vs-discriminative` and `genai.gan-vae` depends on it, while `genai.q.discriminative-vs-generative` stays as a question. Not restored as duplicates: genai.word-vs-contextual-embedding (= genai.contextual-embedding), genai.rag-vs-finetuning (= genai.prompt-vs-rag-vs-finetune), genai.rag-eval-basics (= genai.rag-metrics plus the new genai.retrieval-metrics), genai.finetune-failure-modes (= genai.finetune-pitfalls), genai.model-size-selection (= genai.model-selection). `genai.privacy-pii-copyright` keeps its id but its explanation now covers privacy and PII only; licensing is the separate genai.copyright-licensing.

Advanced tier (A) restored from the draft and cut list: genai.ppo-in-rlhf (prereq ml.policy-gradient), genai.rlaif-constitutional, genai.synthetic-data, genai.reasoning-training, genai.qlora, genai.prompt-tuning-adapters, genai.beam-search, genai.self-consistency, genai.confidence-calibration, genai.graph-rag, genai.rag-freshness-security, genai.agent-eval, genai.online-eval-regression, genai.red-teaming, genai.tool-safety, genai.batching, genai.speculative-decoding, genai.flash-attention, genai.image-as-tokens, genai.model-routing-fallback, genai.data-flywheel. The existing A item genai.mixture-of-experts is kept.

New senior items (not in the draft): genai.rope-positional, genai.compute-optimal-scaling, genai.embedding-finetuning-contrastive, genai.advanced-chunking, genai.agentic-rag, genai.computer-use-agents, genai.constrained-decoding, genai.gqa-mqa, genai.paged-attention, genai.model-parallel-serving, genai.test-time-compute. Also added as I-level: genai.context-management, genai.retrieval-metrics.

New cross-domain prerequisites (all exist in `ml.final.md`): ml.rnn, ml.policy-gradient, ml.calibration, ml.generative-vs-discriminative, ml.gans-intro, ml.distributed-training, ml.ab-test-basics (alongside the earlier boundary ids). Scope line "Excluded ... PPO, RLAIF, synthetic data, reasoning-RL recipes" in Audience & scope is superseded: they are now A concepts.

Final counts (script-verified): 174 concepts; B 50 / I 90 / A 34; anim yes 174 = total (True). Every row now has an `animation idea` ending in a size tag [S]/[M]/[L]. The counts in `## Review notes` above are superseded by this section.
