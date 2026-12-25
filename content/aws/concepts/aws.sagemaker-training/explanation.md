A **SageMaker training job** is a one-off rental of machines to train a model. You describe the job; SageMaker starts the machines, runs your code, saves the result and shuts everything down.

Why care: "How does a SageMaker training job run?" checks that you understand where the code, the data and the model live, and what you pay for.

**The recipe.** With the SageMaker Python SDK:

```python
from sagemaker.estimator import Estimator

est = Estimator(
    image_uri=TRAINING_IMAGE,      # container: your code + libraries
    role=ROLE_ARN,                 # IAM role: may read and write S3
    instance_type="ml.g5.xlarge",  # machine type, with a GPU
    instance_count=1,
    output_path="s3://ml-bucket/models/",
)
est.fit({"train": "s3://ml-bucket/data/train/"})
```

A **container image** is your training program packed together with everything it needs to run. It lives in ECR, AWS's container registry, or you use a ready-made one from AWS.

**What happens after `fit`.**
1. SageMaker launches fresh machines of the type you asked for.
2. It pulls the container image onto them.
3. It copies the training data from S3 onto the machines' disks.
4. Your code trains. Logs and metrics, such as the **loss** (how wrong the model still is), stream to CloudWatch.
5. When your code ends, SageMaker packs the saved model into one file, `model.tar.gz`, and uploads it to the output path in S3.
6. It **terminates the machines**. Billing covers only the time the job ran.

The model file in S3 is what you later register and deploy to an endpoint.

**Faster or cheaper, at a price.**
- **Bigger or more machines** train faster but cost more per hour; several machines need distributed-training code.
- **Spot training** runs on AWS's spare capacity at a large discount, but the job can be interrupted. Your code must save **checkpoints** (progress snapshots) to S3 so it can resume.

> A training job takes a container, data in S3, a machine type and an output path. SageMaker launches the machines, copies the data, runs the code, uploads model.tar.gz to S3 and terminates the machines, so I pay only while it trains.
