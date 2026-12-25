**Amazon SageMaker** is AWS's managed platform for building your own machine-learning models. You write the model code; SageMaker runs the machines for each stage.

Three words first. A **model** is a program learned from example data, such as one that predicts a house price from its size. **Training** is the learning step: the computer studies past examples. **Inference** is using the trained model to predict on new data.

Why care: "What is SageMaker?" and "What steps take a model from data to production?" are standard fresher questions for ML and cloud roles.

**The stations.** Think of a conveyor with four stops. Data and model files wait in S3 between them.

```text
S3 data -> notebook -> training job -> model registry -> endpoint -> app
           explore     big machines     versions          predictions
```

1. **Notebook (SageMaker Studio).** A small, cheap machine where you look at the data in S3 and write training code.
2. **Training job.** SageMaker starts big machines, often with GPUs (chips that speed up training), **only for the job**. They read the data from S3, save the trained model file back to S3, then shut down. You pay only while training runs.
3. **Model registry.** A catalogue of model versions with their scores and an approval status, so you know which version is live and can roll back.
4. **Endpoint.** An always-on web service that loads the approved model and returns predictions to your app.

Around these, SageMaker can monitor the live model and automate the whole path as a pipeline.

**Why the split matters.** Exploring needs a small machine for hours. Training needs huge machines for a short time. Serving needs steady machines all day. Doing all three on one server wastes money or breaks the app; SageMaker gives each stage the right machine.

**Where it fits.** Managed AI APIs such as Rekognition need no training. SageMaker is for when you need a model trained on **your own data**. Running everything yourself on EC2 gives full control but makes you manage every machine.

> SageMaker is AWS's managed ML platform: notebooks to explore, training jobs that start big machines only while training and save the model to S3, a registry of versions, and endpoints that serve predictions.
