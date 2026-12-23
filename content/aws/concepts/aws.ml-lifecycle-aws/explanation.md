The **ML lifecycle** is the path a machine-learning model takes from raw data to production, and back again. It is a **loop**, not a line, because a model that is accurate on launch day slowly gets worse as the world changes.

Why care: "What steps take a model from data to production?" is a standard fresher question. Saying "and then we monitor and retrain" is what separates a good answer.

**The steps, and the AWS piece for each.**

```text
prepare data -> train -> evaluate -> deploy -> monitor
      ^                                          |
      +---------------- retrain on drift --------+
```

1. **Prepare data.** Raw data lands in S3. A processing job cleans it, builds **features** (the inputs the model learns from) and splits it into training and test sets.
2. **Train.** A SageMaker training job learns from the training set and saves the model file to S3.
3. **Evaluate.** Score the new model on test data it has never seen, and compare it with the model already in production. Only a better model passes this **gate**. It is then recorded as a new version in the SageMaker Model Registry and approved.
4. **Deploy.** The approved version goes to an endpoint. Shifting traffic over gradually lets you roll back a bad model.
5. **Monitor.** SageMaker Model Monitor compares live inputs and predictions with the training data. When they drift apart, it raises an alarm.

**Why it loops.** Customer habits, prices and fraud tricks change. This is called **drift**: the live data no longer looks like the training data, so accuracy falls. The answer is to retrain on fresh data and go round again.

**Automate the loop.** Doing these steps by hand is slow and error-prone. **SageMaker Pipelines** runs them as one repeatable workflow, started on a schedule or by the drift alarm. Each model version is then traceable to the data and code that made it.

> Prepare data, train, evaluate against the current model, register and deploy, then monitor for drift and retrain. On AWS that is SageMaker processing, training, Model Registry, endpoints and Model Monitor, automated with SageMaker Pipelines.
