There are three ways to make an LLM do what you need. **Prompting** changes the instructions. **RAG** changes what the model can see. **Fine-tuning** changes the model's weights.

Why care: "RAG vs fine-tuning, and when do you choose each?" is one of the most common GenAI interview questions, and the classic wrong answer is "fine-tune it on our documents".

**Prompting**: write clearer instructions and a few examples. It takes minutes, needs no infrastructure, and is easy to change. It is limited by what fits in the prompt and what the model already knows. **Always try it first.**

**RAG**: at question time, retrieve the relevant passages from your documents and put them in the prompt. It needs an index but no training. To update knowledge, update the documents. Answers can cite sources, and you can filter by user permissions.

**Fine-tuning**: continue training the model on example input/output pairs. It needs good labelled data, training runs and evaluation, and must be repeated to change anything.

| | Prompting | RAG | Fine-tuning |
|---|---|---|---|
| Changes | instructions | what the model sees | the weights |
| Effort | minutes | an index to build | data + training |
| New or changing facts | no | **yes** | poorly |
| Cites sources | no | yes | no |
| Consistent style, format | partly | no | **yes** |

**Why not fine-tune to add facts?** Facts get absorbed unreliably, go stale until the next training run, cannot be cited, and the model can still invent answers. Use **RAG for knowledge**.

**When fine-tuning wins**: behaviour that prompting cannot hold reliably. Examples: always replying in your exact ticket format and tone, or classifying support tickets into 40 internal categories at high volume, where a small fine-tuned model is cheaper and faster than a large prompted one.

**A simple decision order:**

1. Can a better prompt do it? Use prompting.
2. Does it need private or changing knowledge? Add RAG.
3. Is the behaviour still wrong, and do you have many good examples? Fine-tune.

They combine: a fine-tuned model can still answer from RAG context.

> "Prompting changes instructions, RAG adds knowledge at question time, fine-tuning changes behaviour in the weights. For company knowledge I use RAG: fresh, citable, no retraining. I fine-tune for format, tone or a narrow task, and always try prompting first."
