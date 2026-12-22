There are two basic ways to run a large language model in your app. Call a **hosted API**, where a provider runs the model and you pay per token. Or **self-host**: run an open-weight model (one whose weights you can download) on GPUs you rent or own.

Why care: "API or self-host: what are the trade-offs?" comes up in almost every LLM-application interview.

**Hosted API.**
- Nothing to operate: the provider handles GPUs, scaling and updates.
- Often the strongest models, which may be available only this way.
- But every prompt **leaves your network**, and you live with the provider's rate limits, prices and model changes.

**Self-hosting.**
- Data **stays inside** your network; you can pin a model version and fine-tune it freely.
- But you pay for GPUs **every hour, busy or idle**, and your team runs scaling, upgrades, monitoring and on-call.

**Volume decides cost.** An API bill grows in a straight line with tokens. A GPU server is a roughly fixed monthly bill. With illustrative prices:

```python
api_per_million = 5        # dollars per million tokens (illustrative)
gpu_per_month = 2_000      # dollars for one GPU server (illustrative)
for millions in (50, 400, 800):
    print(millions, api_per_million * millions, gpu_per_month)
# 50   250   2000   -> the API is far cheaper
# 400  2000  2000   -> break-even
# 800  4000  2000   -> self-hosting is cheaper
```

Self-hosting wins only above the break-even point, and only if the GPUs stay busy. Engineers' time is a real cost this sum leaves out.

**How to decide.**
- Must the data stay in-house? Self-host, or use a private deployment in your own cloud account.
- Is volume high and **steady**? Self-hosting can pay off.
- Low or spiky volume, or a small team? The API.
- Is the open-weight model you could run good enough for the task? Check on your own test cases.

A common path: start on an API to prove the product works, then move the steady, high-volume parts in-house later.

> A hosted API is pay-per-token with no operations and top models, but data leaves and control is limited. Self-hosting keeps data in and gives full control, but costs fixed GPU money and engineering time. Low or spiky volume favours the API; high, steady volume or strict data rules favour self-hosting.
