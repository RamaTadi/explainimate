AWS's **managed AI services** are machine-learning models that AWS has already trained and runs for you. You call them like any other API: send an input, get a result back.

Why care: "When do you use Rekognition instead of training your own model?" checks that you know the fastest path to an AI feature, and its limits.

**The smallest example.** Tag a photo with Rekognition, AWS's image-analysis service, using boto3 (the AWS SDK for Python):

```python
import boto3

rek = boto3.client("rekognition")
resp = rek.detect_labels(
    Image={"S3Object": {"Bucket": "photos", "Name": "dog.jpg"}},
    MaxLabels=3,
)
for label in resp["Labels"]:
    print(label["Name"], round(label["Confidence"]))
# Dog 99
# Beach 96
# Pet 95      (illustrative output)
```

No training data, no GPUs, no servers. Each label comes with a **confidence** score from 0 to 100, and your code decides which threshold to trust.

**The family.** Each service is one pre-trained skill:

| service | input | output |
|---|---|---|
| Rekognition | image or video | labels, faces, text |
| Textract | scanned document | text, forms, tables |
| Comprehend | text | sentiment, entities |
| Transcribe | audio | text |
| Polly | text | speech |
| Translate | text | text in another language |

**When to train your own instead.** These models know common things: dogs, invoices, angry reviews. They do not know your business. Spotting one specific defect on your own circuit boards is not in their labels. Then you train a custom model, either with a custom-labels feature that learns from a few hundred of your labelled images or fully in SageMaker, AWS's platform for building your own models.

**The trade-off.** Managed APIs give speed and simplicity: you pay per request and ship in a day. You give up control over the model and accuracy on unusual cases, and per-request pricing can add up at very high volume.

> Managed AI services are pre-trained models behind an API, such as Rekognition for images, Textract for documents and Comprehend for text. I use them for common tasks to ship fast, and train a custom model when the problem is specific to my data.
