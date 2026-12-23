**Amazon Bedrock** lets your app use **foundation models** through one API, without running any servers. A foundation model is a large model pre-trained on huge amounts of data, such as a large language model (LLM), that can do many tasks when you give it a **prompt**: summarise, answer, translate, write code.

Why care: "What is Bedrock and how does it differ from SageMaker?" is now a common cloud question.

**The smallest example.** Summarise a support ticket with boto3:

```python
import boto3

br = boto3.client("bedrock-runtime")
resp = br.converse(
    modelId=MODEL_ID,   # any model enabled in your account
    messages=[{"role": "user",
               "content": [{"text": "Summarise: " + ticket}]}],
)
print(resp["output"]["message"]["content"][0]["text"])
```

**How it works.** Bedrock hosts models from several providers, Amazon's own and those of other AI companies, behind the same API. AWS runs the GPUs and scaling. You pay per **token**, a small chunk of text, for what you send and what you get back. To try a different model you mostly change `modelId`. Your prompts are not used to train the providers' models.

**Building blocks around it.**
- **Knowledge Bases**: the model answers from your own documents (retrieval-augmented generation, RAG).
- **Agents**: the model can call your APIs to complete multi-step tasks.
- **Guardrails**: filters for unsafe or off-topic content.
- **Customisation**: fine-tune a model on your examples.

**Bedrock vs SageMaker.**

| | Bedrock | SageMaker |
|---|---|---|
| what you get | ready foundation models | a platform to build your own |
| infrastructure | none to manage | you choose the machines |
| pay for | tokens | machine hours |
| best for | general text and chat tasks | specialised models on your data |

Managed AI APIs such as Rekognition sit beside both: one fixed skill, such as image labels, per API.

> Bedrock is serverless access to foundation models from several providers through one API: send a prompt, pay per token, manage no GPUs. SageMaker is for training and hosting your own models on machines you control.
