# Generative AI / LLMs (prefix `genai`) — curriculum draft

Existing content: `content/genai/` holds only `domain.json` (no concepts, no questions). Every row below is therefore new; "maps to existing" is `—` throughout. Prerequisites outside the domain use the `ml.*` ids owned by the ML domain (assumed ids: `ml.supervised-learning`, `ml.neural-network`, `ml.loss-function`, `ml.gradient-descent`, `ml.backpropagation`, `ml.overfitting`, `ml.train-test-split`, `ml.classification`, `ml.precision-recall`, `ml.vectors`, `ml.probability-basics`). Question seeds are tagged F (fresher) / M (mid) / S (senior).

## Audience & scope
- Serves a fresher or junior engineer preparing for GenAI / LLM-application interviews, starting from "what is an LLM" and climbing to RAG, agents, evals and serving.
- Definitional fresher questions come first: RAG vs fine-tuning, temperature, what is an embedding, what is a token, what is hallucination, what is a prompt. Modules M1-M3 and M8-M11 are the interview core.
- Transformer internals are taught as small single-idea steps (attention, Q/K/V, multi-head, positions, masks) and kept conceptual: no matrix-calculus derivations, no paper-by-paper history.
- Deliberately excluded: general ML (owned by `ml`), vendor-specific API syntax, framework tutorials (LangChain/LlamaIndex code), research-frontier topics, model release history, benchmark leaderboards, GPU kernel engineering, image/audio model internals beyond one overview each.

## Learning path
- M1 What generative AI is — vocabulary and the AI / ML / DL / GenAI map.
- M2 Tokens and text — how text becomes numbers an LLM can read.
- M3 Embeddings — meaning as vectors and measuring similarity.
- M4 Attention and the transformer — the architecture, one idea at a time.
- M5 How LLMs are trained — pretraining, instruction tuning, RLHF, DPO.
- M6 Fine-tuning and adaptation — full fine-tuning, LoRA, and when to use it.
- M7 Using an LLM — chat roles, context window, sampling controls, structured output.
- M8 Prompting — zero/few-shot, chain of thought, prompt design.
- M9 Limits and hallucination — why models are wrong and how to reduce it.
- M10 Retrieval-augmented generation (RAG) — chunking, vector search, reranking, failure modes.
- M11 Agents and tool use — function calling, the agent loop, memory, MCP.
- M12 Evaluation — measuring LLM and RAG quality.
- M13 Inference and serving — KV cache, quantization, latency, cost.
- M14 Safety and responsible use — injection, jailbreaks, privacy, bias, guardrails.
- M15 Beyond text — multimodal, diffusion, reasoning models.
- M16 Production LLM apps — caching, observability, versioning, routing.

## Concepts

### M1 What generative AI is
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.what-is-generative-ai | What is generative AI | B | — | no | What is generative AI? (F); How is it different from traditional ML that predicts labels? (F) | — |
| genai.ai-ml-dl-genai | AI vs ML vs deep learning vs GenAI | B | genai.what-is-generative-ai, ml.supervised-learning | yes | Difference between AI, ML, DL and GenAI? (F) | — |
| genai.discriminative-vs-generative | Discriminative vs generative models | B | ml.classification | no | Discriminative vs generative model? (F) | — |
| genai.what-is-llm | What is a large language model | B | genai.what-is-generative-ai | yes | What is an LLM and why "large"? (F); What do parameters mean? (F) | — |
| genai.next-token-prediction | An LLM predicts the next token | B | genai.what-is-llm | yes | How does an LLM generate text? (F); Is an LLM just autocomplete? (F) | — |
| genai.foundation-models | Foundation models and open vs closed models | B | genai.what-is-llm | no | What is a foundation model? (F); Open-weight vs API-only model: trade-offs? (M) | — |
| genai.llm-use-cases | What LLMs are good and bad at | B | genai.what-is-llm | no | Give three tasks LLMs are good at and three they are bad at. (F) | — |

### M2 Tokens and text
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.token | What is a token | B | genai.what-is-llm | yes | What is a token? (F); Is a token the same as a word? (F) | — |
| genai.tokenization | Tokenization: text to token ids | B | genai.token | yes | What is tokenization and why is it needed? (F) | — |
| genai.subword-bpe | Subword tokenization and BPE | I | genai.tokenization | yes | How does byte-pair encoding build its vocabulary? (M); Why subwords instead of words or characters? (M) | — |
| genai.vocabulary | Vocabulary and out-of-vocabulary text | I | genai.subword-bpe | no | What happens with a word the tokenizer has never seen? (M) | — |
| genai.token-costs | Tokens, pricing and counting | B | genai.token | no | Why are API calls priced per token? (F); Why do non-English texts cost more tokens? (M) | — |
| genai.tokenizer-quirks | Why tokenization explains odd LLM failures | I | genai.subword-bpe | no | Why can an LLM miscount letters in "strawberry"? (M) | — |

### M3 Embeddings
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.embedding | What is an embedding | B | genai.token, ml.vectors | yes | What is an embedding? (F); Why represent meaning as numbers? (F) | — |
| genai.embedding-space | Embedding space: similar meaning is nearby | B | genai.embedding | yes | What does "close in embedding space" mean? (F) | — |
| genai.cosine-similarity | Cosine similarity and distance metrics | B | genai.embedding-space | yes | Cosine similarity vs Euclidean distance? (F); Why normalize vectors? (M) | — |
| genai.word-vs-contextual-embedding | Static vs contextual embeddings | I | genai.embedding | yes | Word2Vec vs transformer embeddings? (M); How does "bank" get different vectors? (M) | — |
| genai.sentence-embedding-models | Sentence/text embedding models | I | genai.embedding-space | no | How do you embed a whole paragraph? (M); Embedding model vs chat model? (F) | — |
| genai.embedding-dimensions | Embedding dimensions and model choice | I | genai.sentence-embedding-models | no | What does 1536 dimensions mean? (F); Trade-off of larger dimensions? (M) | — |
| genai.embedding-uses | What embeddings are used for | B | genai.embedding-space | no | Name uses of embeddings besides RAG. (F) | — |

### M4 Attention and the transformer
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.neural-net-recap-for-llms | Neural network recap for LLMs | B | ml.neural-network | no | What is a parameter / weight? (F) | — |
| genai.rnn-limits | Why sequences needed something better than RNNs | I | ml.neural-network | yes | Why did transformers replace RNNs/LSTMs? (M) | — |
| genai.attention-intuition | Attention: looking at the relevant words | B | genai.embedding | yes | What is attention in simple words? (F) | — |
| genai.self-attention | Self-attention | I | genai.attention-intuition | yes | What is self-attention? (F); What does each token attend to? (M) | — |
| genai.query-key-value | Queries, keys and values | I | genai.self-attention | yes | Explain Q, K, V. (M); Why divide by sqrt(d)? (S) | — |
| genai.multi-head-attention | Multi-head attention | I | genai.query-key-value | yes | Why multiple heads? (M) | — |
| genai.positional-encoding | Positional encoding | I | genai.self-attention | yes | Why does a transformer need position information? (M) | — |
| genai.feed-forward-residual-norm | Feed-forward layers, residuals and layer norm | I | genai.multi-head-attention | yes | What is a residual connection for? (M); What does the FFN do in a block? (S) | — |
| genai.transformer-block | The transformer block and stacking layers | I | genai.feed-forward-residual-norm | yes | Walk through one forward pass of a transformer. (M) | — |
| genai.causal-mask | Causal masking: no peeking ahead | I | genai.self-attention | yes | Why mask future tokens when training a GPT? (M) | — |
| genai.encoder-decoder-types | Encoder-only, decoder-only, encoder-decoder | I | genai.transformer-block | no | BERT vs GPT? (F); When use encoder-decoder (T5)? (M) | — |
| genai.cross-attention | Cross-attention | A | genai.encoder-decoder-types | yes | What is cross-attention and where is it used? (S) | — |
| genai.attention-cost | Attention cost grows with length | I | genai.self-attention | yes | Why is attention quadratic in sequence length? (M) | — |
| genai.parameter-count-scaling | Parameters, data and scaling laws | I | genai.what-is-llm | yes | What does "7B model" mean? (F); What are scaling laws? (M) | — |
| genai.mixture-of-experts | Mixture of experts | A | genai.feed-forward-residual-norm | yes | How does an MoE model use fewer active parameters? (S) | — |
| genai.logits-softmax | Logits and softmax | I | genai.next-token-prediction | yes | What are logits? (M); What does softmax do? (F) | — |

### M5 How LLMs are trained
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.training-stages-overview | The three stages: pretrain, instruct, align | B | genai.what-is-llm | yes | How is ChatGPT-style model trained end to end? (F) | — |
| genai.pretraining | Pretraining on next-token prediction | B | genai.next-token-prediction, ml.loss-function | yes | What is pretraining? (F); What is the training objective? (M) | — |
| genai.pretraining-data | Pretraining data and its problems | I | genai.pretraining | no | Where does training data come from? (F); Why does data quality matter? (M) | — |
| genai.training-loss-gradient | Training loss and gradient descent for LLMs | I | genai.pretraining, ml.gradient-descent, ml.backpropagation | yes | How does a model learn from a wrong prediction? (F) | — |
| genai.instruction-tuning | Supervised fine-tuning for instructions | B | genai.pretraining | yes | Base model vs instruction-tuned model? (F) | — |
| genai.rlhf | RLHF: learning from human preferences | I | genai.instruction-tuning | yes | What is RLHF and why use it? (F); Role of the reward model? (M) | — |
| genai.reward-model | Reward model and preference data | I | genai.rlhf | yes | How is a reward model trained? (M) | — |
| genai.ppo-in-rlhf | Policy optimisation step (PPO) and KL penalty | A | genai.reward-model | yes | Why a KL penalty against the base model? (S) | — |
| genai.dpo | Direct preference optimisation (DPO) | I | genai.rlhf | yes | DPO vs RLHF? (M) | — |
| genai.alignment | Alignment: helpful, honest, harmless | B | genai.rlhf | no | What is model alignment? (F) | — |
| genai.rlaif-constitutional | AI feedback and constitutional training | A | genai.rlhf | no | What is RLAIF? (S) | — |
| genai.distillation | Knowledge distillation | I | genai.pretraining | yes | What is distillation and why do it? (M) | — |
| genai.synthetic-data | Synthetic training data | A | genai.instruction-tuning | no | Risks of training on model-generated data? (S) | — |
| genai.catastrophic-forgetting | Overfitting and catastrophic forgetting | I | genai.instruction-tuning, ml.overfitting | no | What is catastrophic forgetting? (M) | — |
| genai.reasoning-training | Training reasoning models with reinforcement | A | genai.rlhf | no | How are "thinking" models trained differently? (S) | — |

### M6 Fine-tuning and adaptation
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.fine-tuning | What is fine-tuning | B | genai.pretraining | yes | What is fine-tuning? (F); Fine-tuning vs training from scratch? (F) | — |
| genai.full-vs-peft | Full fine-tuning vs parameter-efficient (PEFT) | I | genai.fine-tuning | no | Why not update all weights? (M) | — |
| genai.lora | LoRA: low-rank adapters | I | genai.full-vs-peft | yes | What is LoRA and why is it cheap? (M); What is "rank"? (M) | — |
| genai.qlora | QLoRA | A | genai.lora, genai.quantization | no | LoRA vs QLoRA? (M) | — |
| genai.finetune-data-prep | Preparing fine-tuning data | I | genai.instruction-tuning | no | How much and what kind of data to fine-tune? (M) | — |
| genai.prompt-vs-rag-vs-finetune | Prompting vs RAG vs fine-tuning | B | genai.fine-tuning, genai.what-is-rag | yes | RAG vs fine-tuning: when each? (F) | — |
| genai.finetune-failure-modes | Fine-tuning pitfalls | I | genai.fine-tuning | no | Why can fine-tuning make a model worse? (M) | — |
| genai.prompt-tuning-adapters | Prompt tuning and adapters | A | genai.full-vs-peft | no | Prefix/prompt tuning vs LoRA? (S) | — |

### M7 Using an LLM
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.chat-roles | System, user and assistant messages | B | genai.what-is-llm | yes | What is a system prompt? (F); Does the model remember earlier chats? (F) | — |
| genai.llm-api-call | Anatomy of an LLM API call | B | genai.chat-roles | no | What parameters does a chat completion take? (F) | — |
| genai.context-window | Context window | B | genai.token | yes | What is a context window? (F); What happens when you exceed it? (F) | — |
| genai.stateless-conversation | Statelessness and conversation history | B | genai.context-window | yes | How does a chatbot "remember"? (F) | — |
| genai.long-context-limits | Long context and "lost in the middle" | I | genai.context-window | yes | Is a bigger context window always better? (M) | — |
| genai.decoding-greedy-sampling | Greedy decoding vs sampling | B | genai.logits-softmax | yes | Greedy vs sampling? (F) | — |
| genai.temperature | Temperature | B | genai.decoding-greedy-sampling | yes | What does temperature do? (F); Temperature 0 vs 1? (F) | — |
| genai.top-k-top-p | Top-k and top-p (nucleus) sampling | B | genai.temperature | yes | Top-k vs top-p? (F); Temperature vs top-p? (M) | — |
| genai.beam-search | Beam search | A | genai.decoding-greedy-sampling | yes | Why do chat models rarely use beam search? (S) | — |
| genai.max-tokens-stop | Max tokens, stop sequences and penalties | I | genai.llm-api-call | no | What is a stop sequence? (F); Frequency vs presence penalty? (M) | — |
| genai.determinism | Why outputs differ run to run | I | genai.temperature | no | Can temperature 0 guarantee identical output? (M) | — |
| genai.structured-output | JSON mode and structured outputs | I | genai.llm-api-call | no | How do you get reliable JSON from an LLM? (M) | — |
| genai.streaming | Streaming responses | I | genai.llm-api-call | yes | Why stream tokens? (F) | — |

### M8 Prompting
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.prompt | What is a prompt and prompt engineering | B | genai.chat-roles | no | What is prompt engineering? (F) | — |
| genai.zero-few-shot | Zero-shot and few-shot prompting | B | genai.prompt | yes | Zero-shot vs few-shot? (F) | — |
| genai.prompt-structure | Clear instructions, context and format | B | genai.prompt | no | What makes a good prompt? (F) | — |
| genai.role-prompting | Role and persona prompting | B | genai.prompt | no | Does "act as an expert" help? (F) | — |
| genai.chain-of-thought | Chain-of-thought prompting | I | genai.zero-few-shot | yes | What is chain of thought and why does it help? (F) | — |
| genai.self-consistency | Self-consistency and sampling several answers | A | genai.chain-of-thought, genai.temperature | yes | How does self-consistency improve answers? (S) | — |
| genai.prompt-chaining | Prompt chaining and task decomposition | I | genai.prompt-structure | yes | Why split a task over several prompts? (M) | — |
| genai.prompt-templates | Prompt templates and variables | B | genai.prompt | no | Why use templates rather than f-strings scattered in code? (F) | — |
| genai.prompt-iteration | Iterating and testing prompts | I | genai.prompt-structure | no | How do you know a prompt change is better? (M) | — |
| genai.in-context-learning | In-context learning | I | genai.zero-few-shot | no | How can a model learn from examples without updating weights? (M) | — |

### M9 Limits and hallucination
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.hallucination | What is hallucination | B | genai.next-token-prediction | yes | What is hallucination? (F); Why does an LLM hallucinate? (F) | — |
| genai.reduce-hallucination | Reducing hallucination | I | genai.hallucination | no | How do you reduce hallucinations? (F); Does lower temperature fix it? (M) | — |
| genai.knowledge-cutoff | Knowledge cutoff and stale knowledge | B | genai.pretraining | no | Why does a model not know today's news? (F) | — |
| genai.grounding | Grounding and citing sources | I | genai.hallucination | no | What is grounding? (M) | — |
| genai.llm-bias | Bias in LLM outputs | I | genai.pretraining-data | no | Where does model bias come from? (F) | — |
| genai.llm-math-reasoning-limits | Weak spots: arithmetic, counting, planning | I | genai.next-token-prediction | no | Why do LLMs fail at long arithmetic? (M) | — |
| genai.confidence-calibration | Confidence and calibration | A | genai.hallucination | no | Are token probabilities a reliable confidence signal? (S) | — |

### M10 Retrieval-augmented generation (RAG)
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.what-is-rag | What is RAG | B | genai.embedding, genai.context-window | yes | What is RAG and why use it? (F) | — |
| genai.rag-pipeline | The RAG pipeline: index, retrieve, generate | B | genai.what-is-rag | yes | Walk through a RAG pipeline. (F) | — |
| genai.rag-vs-finetuning | RAG vs fine-tuning | B | genai.what-is-rag, genai.fine-tuning | no | RAG vs fine-tuning: difference and when to choose? (F) | — |
| genai.document-loading | Loading and cleaning documents | B | genai.rag-pipeline | no | How do you ingest PDFs and web pages? (F) | — |
| genai.chunking | Chunking | B | genai.rag-pipeline | yes | What is chunking and why? (F); How pick chunk size? (M) | — |
| genai.chunk-overlap-strategies | Overlap and chunking strategies | I | genai.chunking | yes | Why overlap chunks? (M); Fixed-size vs semantic chunking? (M) | — |
| genai.vector-database | Vector databases | B | genai.embedding-space | yes | What is a vector DB and why not SQL? (F) | — |
| genai.vector-search | Vector similarity search and top-k | B | genai.vector-database, genai.cosine-similarity | yes | How does semantic search work? (F) | — |
| genai.ann-hnsw | Approximate nearest neighbour (HNSW, IVF) | A | genai.vector-search | yes | Exact vs approximate search? (M); How does HNSW work? (S) | — |
| genai.keyword-vs-semantic-search | Keyword (BM25) vs semantic search | I | genai.vector-search | yes | Keyword vs semantic search? (F) | — |
| genai.hybrid-search | Hybrid search | I | genai.keyword-vs-semantic-search | yes | Why combine BM25 and vectors? (M) | — |
| genai.reranking | Reranking | I | genai.vector-search | yes | What is a reranker and why add one? (M); Bi-encoder vs cross-encoder? (S) | — |
| genai.metadata-filtering | Metadata filtering | I | genai.vector-database | no | How restrict retrieval by user, date or source? (M) | — |
| genai.query-rewriting | Query rewriting, multi-query and HyDE | A | genai.rag-pipeline | yes | Why rewrite the user's question before retrieval? (M) | — |
| genai.rag-prompt-assembly | Building the prompt from retrieved context | B | genai.rag-pipeline | no | How do you tell the model to use only the context? (F) | — |
| genai.rag-failure-modes | Why RAG fails | I | genai.rag-pipeline | yes | Answer is wrong: retrieval or generation problem? (M) | — |
| genai.rag-eval-basics | Evaluating retrieval and answers | I | genai.rag-pipeline, genai.llm-eval-basics | no | Metrics for a RAG system? (M) | — |
| genai.graph-rag | Graph RAG and structured retrieval | A | genai.rag-pipeline | no | When does a knowledge graph beat vectors? (S) | — |
| genai.rag-freshness-security | Index freshness and access control | A | genai.metadata-filtering | no | How keep an index fresh and enforce per-user permissions? (S) | — |

### M11 Agents and tool use
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.what-is-agent | What is an LLM agent | B | genai.what-is-llm | yes | What is an agent? (F); Agent vs chatbot vs workflow? (F) | — |
| genai.function-calling | Function calling / tool use | B | genai.structured-output | yes | How does an LLM call a tool? (F) | — |
| genai.agent-loop | The agent loop: think, act, observe | B | genai.function-calling | yes | Describe the ReAct loop. (F) | — |
| genai.react-pattern | ReAct pattern | I | genai.agent-loop, genai.chain-of-thought | yes | What is ReAct? (M) | — |
| genai.planning | Planning and task decomposition | I | genai.agent-loop | yes | How does an agent plan multi-step tasks? (M) | — |
| genai.agent-memory | Short-term and long-term memory | I | genai.agent-loop, genai.vector-database | yes | Types of agent memory? (M) | — |
| genai.workflow-vs-agent | Fixed workflows vs autonomous agents | I | genai.what-is-agent | no | When prefer a workflow over an agent? (M) | — |
| genai.multi-agent | Multi-agent systems | A | genai.agent-loop | yes | Why use several agents? (M); Failure modes? (S) | — |
| genai.mcp | Model Context Protocol (MCP) | I | genai.function-calling | yes | What is MCP and what problem does it solve? (M) | — |
| genai.agent-failures | Why agents fail and how to limit them | I | genai.agent-loop | no | Loops, wrong tools, cost blowups: how to guard? (M) | — |
| genai.human-in-the-loop | Human-in-the-loop and permissions | I | genai.agent-loop | no | Which agent actions need human approval? (M) | — |
| genai.agent-frameworks | Orchestration frameworks (LangChain-style) | I | genai.agent-loop | no | What do frameworks like LangChain provide? (F); Downsides? (M) | — |
| genai.agent-eval | Evaluating agents | A | genai.agent-loop, genai.llm-eval-basics | no | How test a multi-step agent? (S) | — |

### M12 Evaluation
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.llm-eval-basics | Why evaluating LLMs is hard | B | genai.what-is-llm | no | How would you evaluate an LLM app? (F) | — |
| genai.eval-dataset | Building a golden evaluation set | I | genai.llm-eval-basics, ml.train-test-split | no | How build a test set for a chatbot? (M) | — |
| genai.perplexity | Perplexity | I | genai.pretraining | no | What is perplexity? (M) | — |
| genai.overlap-metrics | BLEU, ROUGE and why they fall short | I | genai.llm-eval-basics | no | What does ROUGE measure? (M) | — |
| genai.benchmarks | Public benchmarks (MMLU etc.) and contamination | I | genai.llm-eval-basics | no | Why not trust benchmark scores alone? (M) | — |
| genai.llm-as-judge | LLM-as-judge | I | genai.llm-eval-basics | yes | What is LLM-as-a-judge and its biases? (M) | — |
| genai.human-eval | Human evaluation and annotation | I | genai.llm-eval-basics | no | When is human evaluation needed? (F) | — |
| genai.rag-metrics | Faithfulness, relevance, context precision/recall | I | genai.rag-eval-basics, ml.precision-recall | no | Define faithfulness vs answer relevance. (M) | — |
| genai.online-eval-regression | Regression tests, A/B tests and feedback | A | genai.eval-dataset | no | How do you catch a prompt change breaking things? (M) | — |
| genai.red-teaming | Red teaming | A | genai.llm-eval-basics | no | What is red teaming? (M) | — |

### M13 Inference and serving
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.inference-two-phases | Prefill and decode | I | genai.next-token-prediction | yes | Why is generation sequential? (M) | — |
| genai.kv-cache | KV cache | I | genai.query-key-value, genai.inference-two-phases | yes | What is the KV cache and what does it save? (M) | — |
| genai.latency-throughput | Latency, TTFT and throughput | I | genai.inference-two-phases | no | What is time-to-first-token? (M) | — |
| genai.quantization | Quantization | I | genai.parameter-count-scaling | yes | What is quantization and its trade-off? (F) | — |
| genai.gpu-memory | Why models need GPU memory | I | genai.parameter-count-scaling | yes | How much memory does a 7B model need? (M) | — |
| genai.batching | Batching requests | A | genai.latency-throughput | yes | Static vs continuous batching? (S) | — |
| genai.speculative-decoding | Speculative decoding | A | genai.inference-two-phases | yes | How does speculative decoding speed things up? (S) | — |
| genai.flash-attention | FlashAttention intuition | A | genai.attention-cost | no | Why is FlashAttention faster? (S) | — |
| genai.prompt-caching | Prompt (prefix) caching | I | genai.kv-cache | no | How cut cost for repeated long prompts? (M) | — |
| genai.serving-options | Hosted API vs self-hosting | I | genai.foundation-models | no | API vs self-host: trade-offs? (M) | — |
| genai.model-size-selection | Choosing a model size and cost control | I | genai.token-costs | no | Small vs large model for a task? (M) | — |

### M14 Safety and responsible use
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.prompt-injection | Prompt injection | B | genai.chat-roles | yes | What is prompt injection? (F); Direct vs indirect? (M) | — |
| genai.jailbreaks | Jailbreaks | I | genai.alignment | no | What is a jailbreak? (F) | — |
| genai.guardrails | Guardrails and content moderation | I | genai.llm-api-call | yes | How do you add guardrails to an LLM app? (M) | — |
| genai.privacy-pii | Privacy, PII and data leakage | I | genai.pretraining-data | no | Risks of sending customer data to an API? (F) | — |
| genai.copyright-licensing | Copyright and licensing basics | I | genai.pretraining-data | no | Who owns generated content? (F) | — |
| genai.responsible-ai | Fairness, transparency, misuse | B | genai.llm-bias | no | What is responsible AI? (F) | — |
| genai.tool-safety | Least privilege for tools and agents | A | genai.prompt-injection, genai.function-calling | no | How limit damage from injected instructions? (S) | — |

### M15 Beyond text
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.multimodal | Multimodal models | B | genai.embedding | yes | What is a multimodal model? (F) | — |
| genai.image-as-tokens | How images become tokens (vision transformer) | A | genai.multimodal, genai.transformer-block | yes | How does a transformer read an image? (S) | — |
| genai.diffusion | Diffusion models for images | I | genai.what-is-generative-ai | yes | How does an image diffusion model work? (M) | — |
| genai.gan-vae | GANs and VAEs (older generators) | I | genai.discriminative-vs-generative | yes | GAN vs diffusion? (M) | — |
| genai.text-to-image-prompting | Text-to-image conditioning | I | genai.diffusion | no | How does a text prompt steer an image? (M) | — |
| genai.reasoning-models | Reasoning ("thinking") models | I | genai.chain-of-thought | no | What is a reasoning model and when use it? (M) | — |
| genai.speech-models | Speech-to-text and text-to-speech | I | genai.multimodal | no | How does a voice assistant use LLMs? (F) | — |

### M16 Production LLM apps
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.llm-app-architecture | Typical LLM app architecture | B | genai.llm-api-call | yes | Sketch a production chatbot architecture. (M) | — |
| genai.response-caching | Response and semantic caching | I | genai.llm-app-architecture, genai.cosine-similarity | no | How cache LLM answers? (M) | — |
| genai.observability | Logging, tracing and monitoring | I | genai.llm-app-architecture | no | What do you log for an LLM app? (M) | — |
| genai.prompt-versioning | Versioning prompts and models | I | genai.prompt-templates | no | Why version prompts? (M) | — |
| genai.model-routing-fallback | Routing, retries and fallbacks | A | genai.llm-app-architecture | no | How handle rate limits and outages? (S) | — |
| genai.cost-optimisation | Cost optimisation | I | genai.token-costs, genai.prompt-caching | no | Name ways to cut LLM cost. (M) | — |
| genai.data-flywheel | User feedback loop | A | genai.observability | no | How improve a deployed app from feedback? (S) | — |

## Cut list
- Transformer maths derivations (full softmax/gradient derivations, RoPE/ALiBi variants, GQA/MQA): senior-research detail; positional encoding kept at idea level.
- Specific model histories (GPT-1..4, LLaMA versions, Claude/Gemini lineup) and leaderboards: version trivia, goes stale.
- Framework code tutorials (LangChain, LlamaIndex, specific vector DB APIs): vendor/API trivia; only the idea is taught.
- GPU kernels, tensor/pipeline parallelism, ZeRO, distributed training details: infra-specialist.
- Pretraining-from-scratch recipes (learning-rate schedules, optimiser tuning, tokenizer training pipelines): not asked in application interviews.
- Model merging, pruning, model editing, mechanistic interpretability: frontier research.
- Detailed audio/video generation, NeRF, 3D: out of scope; one overview each (speech, diffusion).
- Prompt "magic tricks" (emotional prompts, tipping) and trending jailbreak strings: not durable.
- Old-school NLP (TF-IDF classifiers, n-gram LMs, NER pipelines): belongs to `ml`/NLP basics if wanted. TF-IDF only appears inside BM25 context.
- Long tail of agent patterns (reflection, tree-of-thoughts, AutoGPT clones): covered by one planning concept; overrule if wanted.
- Embedding fine-tuning and contrastive training detail: advanced; revisit if interviews demand.

## Counts
- Total concepts: 163 (mechanical count of table rows; above the 80-140 target because GenAI spans tokens, architecture, training, RAG, agents, evals and serving. Reviewer may trim M15, M16, M5 advanced rows and the A-level rows first).
- By level: B = 52, I = 85, A = 26.
- anim yes: 84 (about 52%); anim no: 79.

## Questions-only items
| slug (`genai.q.<slug>`) | question |
|---|---|
| ai-vs-ml-vs-dl | What is the difference between AI, machine learning, deep learning and generative AI? |
| rag-vs-finetuning | RAG vs fine-tuning: which would you choose to give a model your company's documents, and why? |
| base-vs-instruct-model | What is the difference between a base model and an instruction-tuned (chat) model? |
| bert-vs-gpt | What is the difference between BERT and GPT? |
| temperature-vs-top-p | What is the difference between temperature and top-p? |
| token-vs-word | Is a token the same as a word? Give an example where they differ. |
| embedding-vs-one-hot | How is an embedding different from a one-hot vector? |
| cosine-vs-euclidean | Cosine similarity vs Euclidean distance for comparing embeddings? |
| context-window-vs-memory | Context window vs "memory": does an LLM remember previous conversations? |
| zero-vs-few-shot | Zero-shot vs few-shot vs fine-tuning for teaching a new format. |
| encoder-vs-decoder | Encoder vs decoder in a transformer. |
| bi-vs-cross-encoder | Bi-encoder vs cross-encoder in retrieval. |
| keyword-vs-vector-search | Keyword search vs vector search, and why many systems use both. |
| prompt-injection-vs-jailbreak | Prompt injection vs jailbreak. |
| agent-vs-chatbot | Agent vs chatbot vs fixed workflow. |
| lora-vs-full-finetune | LoRA vs full fine-tuning. |
| rlhf-vs-dpo | RLHF vs DPO. |
| hallucination-causes | Why do LLMs hallucinate, and can you eliminate it entirely? |
| quantization-tradeoff | What does quantization trade away to gain speed and memory? |
| open-vs-closed-models | Open-weight models vs closed API models: when choose each? |
| precision-recall-retrieval | Precision vs recall in retrieval for RAG. |
| llm-vs-traditional-ml | When use an LLM versus a classic ML classifier? |
| gen-vs-discriminative | Generative vs discriminative models with an example of each. |
| parameters-vs-tokens | What is the difference between model parameters and tokens? |
