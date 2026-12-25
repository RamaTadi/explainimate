Once a model is trained, **inference** means using it to make predictions. SageMaker can serve the very same model file in four ways. The right one depends on whether someone is waiting for the answer.

Why care: "Real-time endpoint vs batch transform?" is a common question, and the answer shows you think about latency and cost together.

**Real-time endpoint.** SageMaker keeps machines running the model behind an HTTPS address. Your app sends one request and gets a prediction in milliseconds:

```text
app: "score transaction 7731"  ->  endpoint  ->  "fraud risk 0.92"
```

Use it when a user is waiting, such as a fraud check during checkout. It can scale with traffic, but the machines are **billed every hour, even when idle**.

**Batch transform.** No endpoint at all. You start a job that reads a whole dataset from S3, starts machines, runs the model over every record, writes the predictions back to S3, and shuts down. Use it when nobody is waiting, such as scoring every customer's churn risk overnight for tomorrow's emails. You pay only while the job runs.

**The two in-between options.**
- **Serverless inference** runs the model only when requests arrive and **scales to zero**. It suits low or spiky traffic, but the first request after a quiet spell waits for a **cold start**, the time to load the model.
- **Asynchronous inference** puts each request in a queue. It handles large inputs and long processing, minutes rather than milliseconds, writes the result to S3 and notifies you. It can also scale to zero when the queue is empty.

**How to choose.**

| need | choose |
|---|---|
| user waiting, steady traffic | real-time endpoint |
| user waiting, rare or spiky traffic | serverless |
| big inputs, minutes per request | asynchronous |
| a whole dataset, nobody waiting | batch transform |

> The same model can be served live or offline. A real-time endpoint answers in milliseconds but is billed while idle; batch transform scores a whole S3 dataset and shuts down. Serverless scales to zero with cold starts, and async queues large, slow requests.
