A model's life has two phases. **Training** learns the model's numbers (its parameters) from many labelled examples. **Inference** uses the finished model to make a prediction on new data.

Why care: "training vs inference" and "batch vs real-time prediction" are standard first questions about putting models into production, and the choice shapes cost, speed and freshness.

**Training happens rarely; inference happens constantly.** You train once, say every week, on millions of rows. It can take hours and needs no user waiting. The result is a saved **model file**. Inference then runs that file on every new case, perhaps millions of times a day.

**Two ways to serve predictions.** *Serving* means making the model's predictions available to the product.

- **Batch serving.** A scheduled job, for example every night, scores every customer and writes the scores to a table. The app just looks the score up. Example: "who is likely to cancel next month?" for tomorrow's call list.
- **Real-time serving.** The model runs behind an **endpoint**: a server address that answers requests. A request arrives with fresh inputs, the model predicts, and the answer returns in milliseconds. The delay before the answer is called **latency**. Example: is this card payment fraud, while the customer waits at the till?

**How to choose.**

| | batch | real-time |
|---|---|---|
| inputs | known in advance | only known at request time |
| freshness | as old as the last run | up to the moment |
| speed limit | hours are fine | must answer fast (low latency) |
| cost and effort | simple, cheap | always-on servers, fast features |

Pick batch when predictions can be computed ahead of time and a few hours of staleness is fine. Pick real-time when the input only exists at the moment of the request, like the payment being made right now.

**A common slip.** Real-time serving must compute each input feature quickly and in the same way as training did. A feature that took an hour to compute during training cannot be used if the endpoint must answer in 50 milliseconds.

> "Training fits the model's parameters once, offline, on lots of data; inference applies the saved model to new inputs. Batch serving precomputes predictions on a schedule, cheaply but stale; real-time serving answers each request within milliseconds from fresh inputs."
