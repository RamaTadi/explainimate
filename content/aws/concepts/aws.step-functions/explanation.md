Real processes have several steps. Placing an order means: validate it, charge the card, check stock, then ship it, or refund if stock ran out. Where does the logic that connects those steps live?

**The fragile way: a chain of functions.** Function A calls B, which calls C. Each caller sits waiting, and paying, while the next one runs, all under Lambda's 15-minute limit. Retries and error handling are scattered through the code. When C fails, nothing records how far the order got, or that the card was already charged.

**AWS Step Functions** moves the connecting logic out of your code. You describe the workflow as a **state machine**: named steps, called **states**, and the transitions between them, written in JSON.
- A **Task** state calls a Lambda function or another AWS service.
- A **Choice** state picks a branch based on the data, such as "in stock?".
- **Wait**, **Parallel** and **Map** states pause, run branches side by side, or repeat a step for each item in a list.

```json
"ChargeCard": {
  "Type": "Task",
  "Resource": "arn:aws:lambda:...:function:charge",
  "Retry": [{"ErrorEquals": ["States.ALL"], "MaxAttempts": 3, "BackoffRate": 2}],
  "Catch": [{"ErrorEquals": ["States.ALL"], "Next": "NotifyFailure"}],
  "Next": "CheckStock"
}
```

**What the service does for each run, called an execution:**
- Passes each step's output to the next step as input.
- **Retries** a failing step by your rule, waiting longer each time (**backoff**), so a brief outage heals itself.
- **Catches** errors that remain and sends the execution to a fallback step, such as a refund.
- **Records** every step's input and output, so you can see exactly where an order stopped.

Your functions become small and single-purpose. None of them knows what comes next.

**Two types**
- **Standard** workflows: long-running (up to a year), each step runs once, full history. Good for orders and approvals.
- **Express** workflows: short (up to five minutes) and high-volume, and a step may run more than once. Good for processing streams of events.

> I use Step Functions when a process has several steps, branches, retries or waits. It runs a state machine that passes data between steps, retries with backoff, catches errors into compensating steps and records every execution, instead of a fragile chain of Lambdas calling each other.
