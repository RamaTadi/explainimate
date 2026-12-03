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
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.what-is-generative-ai | What is generative AI | B | — | no | (F) What is generative AI? (F) How is it different from traditional ML that predicts labels? | — |
| genai.ai-ml-dl-genai | AI vs ML vs deep learning vs GenAI | B | genai.what-is-generative-ai, ml.supervised-learning | no | (F) Difference between AI, ML, DL and GenAI? | — |
| genai.what-is-llm | What is a large language model | B | genai.what-is-generative-ai | yes | (F) What is an LLM and why "large"? (F) What do parameters mean? | — |
| genai.next-token-prediction | An LLM predicts the next token | B | genai.what-is-llm | yes | (F) How does an LLM generate text? (F) Is an LLM just autocomplete? | — |
| genai.foundation-models | Foundation models, open vs closed models | B | genai.what-is-llm | no | (F) What is a foundation model? (F) Open-weight vs API-only model? | — |
| genai.llm-use-cases | What LLMs are good and bad at | B | genai.what-is-llm | no | (F) Name three tasks LLMs are good at and three they are bad at. (F) Why do LLMs fail at long arithmetic? | — |

### M2 Tokens and text
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.token | What is a token | B | genai.what-is-llm | yes | (F) What is a token? (F) Is a token the same as a word? | — |
| genai.tokenization | Tokenization: text to token ids | B | genai.token | yes | (F) What is tokenization and why is it needed? | — |
| genai.subword-bpe | Subword tokenization, BPE and vocabulary | I | genai.tokenization | yes | (F) Why subwords instead of whole words? (M) How does BPE build its vocabulary? (F) What happens to a word the tokenizer never saw? | — |
| genai.tokenizer-quirks | Why tokenization explains odd LLM failures | I | genai.subword-bpe | no | (F) Why can an LLM miscount the letters in "strawberry"? | — |
| genai.token-costs | Tokens, pricing and counting | B | genai.token | no | (F) Why are API calls priced per token? (M) Why do non-English texts cost more tokens? | — |

### M3 Embeddings
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.embedding | What is an embedding | B | genai.token, ml.vectors-and-dot-product | yes | (F) What is an embedding? (F) Why represent meaning as numbers? (F) Embedding vs one-hot? | — |
| genai.embedding-space | Embedding space: similar meaning is nearby | B | genai.embedding | yes | (F) What does "close in embedding space" mean? (F) Name uses of embeddings besides RAG. | — |
| genai.cosine-similarity | Cosine similarity and distance metrics | B | genai.embedding-space, ml.vectors-and-dot-product | yes | (F) Cosine similarity vs Euclidean distance? (M) Why normalize vectors? | — |
| genai.contextual-embedding | Static vs contextual embeddings | I | genai.embedding, ml.word-embeddings | yes | (F) How can the word "bank" get different vectors? (M) Word2Vec vs transformer embeddings? | — |
| genai.sentence-embedding-models | Text embedding models and dimensions | I | genai.embedding-space | no | (F) How do you embed a whole paragraph? (F) What does 1536 dimensions mean? (F) Embedding model vs chat model? | — |

### M4 Attention and the transformer
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.attention-intuition | Attention: looking at the relevant words | B | genai.embedding, ml.layers-mlp | yes | (F) What is attention in simple words? (M) Why did transformers replace RNNs/LSTMs? | — |
| genai.self-attention | Self-attention | I | genai.attention-intuition, ml.seq2seq-attention-intro | yes | (F) What is self-attention? (F) What does each token attend to? | — |
| genai.query-key-value | Queries, keys and values | I | genai.self-attention | yes | (F) What are Q, K and V in plain words? (S) Why divide by sqrt(d)? | — |
| genai.multi-head-attention | Multi-head attention | I | genai.query-key-value | yes | (F) Why use multiple attention heads? | — |
| genai.positional-encoding | Positional encoding | I | genai.self-attention | yes | (F) Why does a transformer need position information? | — |
| genai.feed-forward-residual-norm | Feed-forward layers, residuals and layer norm | I | genai.multi-head-attention, ml.layer-norm, ml.resnet-skip | yes | (F) What is a residual connection for? (M) What does the feed-forward layer do in a block? | — |
| genai.transformer-block | The transformer block and stacking layers | I | genai.feed-forward-residual-norm | yes | (F) Walk through one forward pass of a transformer. | — |
| genai.causal-mask | Causal masking: no peeking ahead | I | genai.self-attention | yes | (F) Why mask future tokens when training a GPT? | — |
| genai.encoder-decoder-types | Encoder-only, decoder-only, encoder-decoder (and cross-attention) | I | genai.transformer-block | no | (F) BERT vs GPT? (M) When use an encoder-decoder such as T5? (S) What is cross-attention? | — |
| genai.attention-cost | Attention cost grows with length | I | genai.self-attention | yes | (F) Why is long input expensive for a transformer? (M) Why is attention quadratic in sequence length? | — |
| genai.parameter-count-scaling | Parameters, data and scaling laws | I | genai.what-is-llm | no | (F) What does "7B model" mean? (M) What are scaling laws? | — |
| genai.logits-softmax | Logits and softmax | I | genai.next-token-prediction, ml.softmax-regression | yes | (F) What does softmax do? (M) What are logits? | — |
| genai.mixture-of-experts | Mixture of experts | A | genai.feed-forward-residual-norm | yes | (S) How does an MoE model use fewer active parameters per token? | — |

### M5 How LLMs are trained
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.training-stages-overview | The three stages: pretrain, instruct, align | B | genai.what-is-llm | yes | (F) How is a ChatGPT-style model trained end to end? | — |
| genai.pretraining | Pretraining on next-token prediction | B | genai.next-token-prediction, ml.loss-function, ml.gradient-descent, ml.backpropagation | yes | (F) What is pretraining? (F) How does the model learn from a wrong prediction? | — |
| genai.pretraining-data | Pretraining data and its problems | I | genai.pretraining | no | (F) Where does training data come from? (M) Why does data quality matter? | — |
| genai.instruction-tuning | Supervised fine-tuning for instructions | B | genai.pretraining | yes | (F) Base model vs instruction-tuned model? | — |
| genai.rlhf | RLHF: learning from human preferences | I | genai.instruction-tuning | yes | (F) What is RLHF and why use it? (M) Role of the reward model? | — |
| genai.dpo | Direct preference optimisation (DPO) | I | genai.rlhf | no | (F) How is DPO simpler than RLHF? (M) DPO vs RLHF? | — |
| genai.alignment | Alignment: helpful, honest, harmless | B | genai.rlhf | no | (F) What is model alignment? | — |
| genai.distillation | Knowledge distillation | I | genai.pretraining | yes | (F) What is distillation and why do it? | — |

### M6 Fine-tuning and adaptation
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.fine-tuning | What is fine-tuning | B | genai.pretraining, ml.transfer-learning | yes | (F) What is fine-tuning? (F) Fine-tuning vs training from scratch? | — |
| genai.lora | LoRA and parameter-efficient fine-tuning | I | genai.fine-tuning | yes | (F) Why not update all the weights? (F) What is LoRA and why is it cheap? (M) What is "rank"? | — |
| genai.finetune-data-prep | Preparing fine-tuning data | I | genai.instruction-tuning | no | (F) What kind and how much data do you need to fine-tune? | — |
| genai.finetune-pitfalls | Fine-tuning pitfalls and catastrophic forgetting | I | genai.fine-tuning, ml.overfitting | no | (F) Why can fine-tuning make a model worse? (M) What is catastrophic forgetting? | — |

### M7 Using an LLM
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.chat-roles | System, user and assistant messages | B | genai.what-is-llm | yes | (F) What is a system prompt? (F) Does the model remember earlier chats? | — |
| genai.llm-api-call | Anatomy of an LLM API call (max tokens, stop sequences) | B | genai.chat-roles | no | (F) What parameters does a chat completion take? (F) What is a stop sequence? | — |
| genai.context-window | Context window | B | genai.token | yes | (F) What is a context window? (F) What happens when you exceed it? | — |
| genai.stateless-conversation | Statelessness and conversation history | B | genai.context-window, genai.chat-roles | yes | (F) How does a chatbot "remember"? | — |
| genai.long-context-limits | Long context and "lost in the middle" | I | genai.context-window | yes | (F) Is a bigger context window always better? | — |
| genai.decoding-greedy-sampling | Greedy decoding vs sampling (and beam search) | B | genai.logits-softmax | yes | (F) Greedy vs sampling? (S) Why do chat models rarely use beam search? | — |
| genai.temperature | Temperature (and why outputs vary run to run) | B | genai.decoding-greedy-sampling | yes | (F) What does temperature do? (F) Temperature 0 vs 1? (M) Does temperature 0 guarantee identical output? | — |
| genai.top-k-top-p | Top-k and top-p (nucleus) sampling | B | genai.temperature | yes | (F) Top-k vs top-p? (M) Temperature vs top-p? | — |
| genai.structured-output | JSON mode and structured outputs | I | genai.llm-api-call | no | (F) How do you get reliable JSON from an LLM? | — |
| genai.streaming | Streaming responses | I | genai.llm-api-call | no | (F) Why stream tokens to the user? | — |

### M8 Prompting
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.prompt | What is a prompt and prompt engineering | B | genai.chat-roles | no | (F) What is prompt engineering? | — |
| genai.zero-few-shot | Zero-shot and few-shot prompting | B | genai.prompt | yes | (F) Zero-shot vs few-shot? | — |
| genai.in-context-learning | In-context learning | I | genai.zero-few-shot | no | (F) How can a model learn from examples without updating weights? | — |
| genai.prompt-structure | Clear instructions, role, context, format and templates | B | genai.prompt | no | (F) What makes a good prompt? (F) Does "act as an expert" help? (F) Why use prompt templates? | — |
| genai.chain-of-thought | Chain-of-thought prompting | I | genai.zero-few-shot | yes | (F) What is chain of thought and why does it help? | — |
| genai.prompt-chaining | Prompt chaining and task decomposition | I | genai.prompt-structure | no | (F) Why split a task over several prompts? | — |
| genai.prompt-iteration | Iterating and testing prompts | I | genai.prompt-structure | no | (F) How do you know a prompt change is better? | — |

### M9 Limits and hallucination
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.hallucination | What is hallucination | B | genai.next-token-prediction | yes | (F) What is hallucination? (F) Why does an LLM hallucinate? | — |
| genai.reduce-hallucination | Reducing hallucination and grounding | I | genai.hallucination | no | (F) How do you reduce hallucinations? (M) Does lower temperature fix it? | — |
| genai.knowledge-cutoff | Knowledge cutoff and stale knowledge | B | genai.pretraining | no | (F) Why does a model not know today's news? | — |
| genai.llm-bias | Bias in LLM outputs | I | genai.pretraining-data | no | (F) Where does model bias come from? | — |

### M10 Retrieval-augmented generation (RAG)
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.what-is-rag | What is RAG | B | genai.embedding, genai.context-window | yes | (F) What is RAG and why use it? | — |
| genai.rag-pipeline | The RAG pipeline: index, retrieve, generate | B | genai.what-is-rag | yes | (F) Walk through a RAG pipeline. (F) How do you ingest PDFs and web pages? | — |
| genai.chunking | Chunking, overlap and strategies | B | genai.rag-pipeline | yes | (F) What is chunking and why? (F) Why overlap chunks? (M) How do you pick chunk size? | — |
| genai.vector-database | Vector databases | B | genai.embedding-space | yes | (F) What is a vector DB and why not plain SQL? | — |
| genai.vector-search | Vector similarity search and top-k | B | genai.vector-database, genai.cosine-similarity | yes | (F) How does semantic search work? | — |
| genai.ann-hnsw | Approximate nearest neighbour (HNSW, IVF) | I | genai.vector-search | yes | (F) Why not compare the query to every vector? (M) Exact vs approximate search? (S) How does HNSW work? | — |
| genai.keyword-vs-semantic-search | Keyword (BM25) vs semantic search | I | genai.vector-search | yes | (F) Keyword vs semantic search? | — |
| genai.hybrid-search | Hybrid search | I | genai.keyword-vs-semantic-search | yes | (F) Why combine keyword and vector search? | — |
| genai.reranking | Reranking | I | genai.vector-search | yes | (F) What is a reranker and why add one? (S) Bi-encoder vs cross-encoder? | — |
| genai.metadata-filtering | Metadata filtering | I | genai.vector-database | no | (F) How do you restrict retrieval by user, date or source? | — |
| genai.query-rewriting | Query rewriting, multi-query and HyDE | I | genai.rag-pipeline | yes | (F) Why rewrite the user's question before retrieval? | — |
| genai.rag-prompt-assembly | Building the prompt from retrieved context | B | genai.rag-pipeline | no | (F) How do you tell the model to use only the given context? | — |
| genai.rag-failure-modes | Why RAG fails | I | genai.rag-pipeline | yes | (F) The answer is wrong: is retrieval or generation at fault? | — |
| genai.prompt-vs-rag-vs-finetune | Prompting vs RAG vs fine-tuning | B | genai.what-is-rag, genai.fine-tuning | yes | (F) RAG vs fine-tuning: difference and when to choose each? (F) Which gives a model new company knowledge? | — |

### M11 Agents and tool use
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.what-is-agent | What is an LLM agent | B | genai.what-is-llm | yes | (F) What is an agent? (F) Agent vs chatbot vs workflow? | — |
| genai.function-calling | Function calling / tool use | B | genai.structured-output, genai.what-is-agent | yes | (F) How does an LLM call a tool? | — |
| genai.agent-loop | The agent loop: think, act, observe | B | genai.function-calling | yes | (F) Describe the agent loop. | — |
| genai.react-pattern | ReAct pattern | I | genai.agent-loop, genai.chain-of-thought | yes | (F) What is ReAct? | — |
| genai.planning | Planning and task decomposition | I | genai.agent-loop | yes | (F) How does an agent plan a multi-step task? | — |
| genai.agent-memory | Short-term and long-term memory | I | genai.agent-loop, genai.vector-database | yes | (F) What kinds of memory can an agent have? | — |
| genai.workflow-vs-agent | Fixed workflows vs autonomous agents | I | genai.what-is-agent | no | (F) When would you prefer a fixed workflow over an agent? | — |
| genai.mcp | Model Context Protocol (MCP) | I | genai.function-calling | yes | (F) What is MCP and what problem does it solve? | — |
| genai.multi-agent | Multi-agent systems | I | genai.agent-loop | no | (F) Why would you use several agents? (S) Failure modes? | — |
| genai.agent-failures | Why agents fail, human approval and limiting damage | I | genai.agent-loop | no | (F) An agent loops or runs up cost: how do you guard against it? (M) Which actions need human approval? | — |

### M12 Evaluation
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.llm-eval-basics | Why evaluating LLMs is hard | B | genai.what-is-llm | no | (F) How would you evaluate an LLM app? (F) When is human evaluation needed? | — |
| genai.eval-dataset | Building a golden evaluation set and regression tests | I | genai.llm-eval-basics, ml.train-test-split | no | (F) How do you build a test set for a chatbot? (M) How do you catch a prompt change breaking things? | — |
| genai.classic-llm-metrics | Perplexity, BLEU/ROUGE and public benchmarks | I | genai.llm-eval-basics, genai.pretraining | no | (F) What is perplexity? (F) What does ROUGE measure? (F) Why not trust benchmark scores alone? | — |
| genai.llm-as-judge | LLM-as-judge | I | genai.llm-eval-basics | yes | (F) What is LLM-as-a-judge? (M) What are its biases? | — |
| genai.rag-metrics | RAG metrics: faithfulness, relevance, context precision/recall | I | genai.rag-failure-modes, genai.llm-eval-basics, ml.precision-recall | no | (F) What metrics would you use for a RAG system? (M) Faithfulness vs answer relevance? | — |

### M13 Inference and serving
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.inference-two-phases | Prefill and decode | I | genai.next-token-prediction | yes | (F) Why is generation sequential, one token at a time? | — |
| genai.kv-cache | KV cache | I | genai.query-key-value, genai.inference-two-phases | yes | (F) What is the KV cache and what does it save? | — |
| genai.latency-throughput | Latency, time-to-first-token and throughput | I | genai.inference-two-phases | no | (F) What is time-to-first-token? (F) Latency vs throughput? | — |
| genai.quantization | Quantization | I | genai.parameter-count-scaling | yes | (F) What is quantization and what is its trade-off? | — |
| genai.gpu-memory | Why models need GPU memory | I | genai.parameter-count-scaling, ml.gpu-and-frameworks | yes | (F) How much memory does a 7B model need? | — |
| genai.prompt-caching | Prompt (prefix) caching | I | genai.kv-cache | no | (F) How can you cut cost for repeated long prompts? | — |
| genai.serving-options | Hosted API vs self-hosting | I | genai.foundation-models | no | (F) API vs self-host: trade-offs? | — |
| genai.model-selection | Choosing a model size and capability | I | genai.token-costs, genai.parameter-count-scaling | no | (F) Small vs large model for a given task? | — |

### M14 Safety and responsible use
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.prompt-injection | Prompt injection | B | genai.chat-roles | yes | (F) What is prompt injection? (M) Direct vs indirect injection? | — |
| genai.jailbreaks | Jailbreaks | I | genai.alignment | no | (F) What is a jailbreak? (F) Jailbreak vs prompt injection? | — |
| genai.guardrails | Guardrails and content moderation | I | genai.llm-api-call | yes | (F) How do you add guardrails to an LLM app? | — |
| genai.privacy-pii-copyright | Privacy, PII, copyright and licensing | I | genai.pretraining-data | no | (F) What are the risks of sending customer data to an API? (F) Who owns generated content? | — |
| genai.responsible-ai | Fairness, transparency, misuse | B | genai.llm-bias | no | (F) What is responsible AI? | — |

### M15 Beyond text
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.multimodal | Multimodal models | B | genai.embedding | yes | (F) What is a multimodal model? (F) How does a voice assistant use an LLM? | — |
| genai.diffusion | Diffusion models for images | I | genai.what-is-generative-ai | yes | (F) How does an image diffusion model work? (M) GAN vs diffusion? | — |
| genai.reasoning-models | Reasoning ("thinking") models | I | genai.chain-of-thought | no | (F) What is a reasoning model and when would you use one? | — |

### M16 Production LLM apps
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| genai.llm-app-architecture | Typical LLM app architecture (retries, rate limits, fallbacks) | B | genai.llm-api-call | yes | (F) Sketch a production chatbot architecture. (M) How do you handle rate limits and outages? | — |
| genai.response-caching | Response and semantic caching | I | genai.llm-app-architecture, genai.cosine-similarity | no | (F) How can you cache LLM answers? | — |
| genai.observability | Logging, tracing and monitoring | I | genai.llm-app-architecture | no | (F) What do you log for an LLM app? | — |
| genai.prompt-versioning | Versioning prompts and models | I | genai.prompt-structure, genai.llm-app-architecture | no | (F) Why version prompts? | — |
| genai.cost-optimisation | Cost optimisation | I | genai.token-costs, genai.prompt-caching, genai.model-selection | no | (F) Name ways to cut LLM cost. | — |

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
- genai.q.agent-frameworks — What do frameworks like LangChain provide and what are the downsides?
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
