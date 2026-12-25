A **checkpoint** is a small saved note that says "these steps are already finished". When a pipeline crashes, the restarted run reads that note and carries on from the step that failed, instead of starting again from step 1.

Why care: "How does your pipeline resume after a failure?" is a standard interview question. Without checkpoints, a crash in the last hour of a five-hour job costs five hours.

**The smallest example.** A nightly job has five steps: extract, clean, join, aggregate, load. Each step reads the previous step's output from storage and writes its own output to storage.

```python
done = read_checkpoint()          # e.g. {"extract", "clean"}
for step in ["extract", "clean", "join", "aggregate", "load"]:
    if step in done:
        continue                  # finished last time: skip it
    run(step)                     # writes this step's output to storage
    save_checkpoint(step)         # only after the output is safely written
```

The job crashes in the middle of `join`. The checkpoint holds `extract` and `clean`. On restart, the loop skips those two and starts at `join`. Nothing finished is redone.

**Why it works.** Two rules make this safe.

1. **Write first, then mark done.** If the job saved the checkpoint before the output was complete, a crash in between would leave a step marked done with missing data. Saving it after means the worst case is redoing one step.
2. **Each step must be safe to rerun.** The failed step may have left half-written output. When it reruns it must **overwrite** that output, not add to it. In other words, the step must be **idempotent**: running it twice gives the same result as running it once.

**Where the checkpoint lives.** Anywhere that survives a crash: a small table, a file in storage, or the state your scheduler already keeps for each task. Orchestrators, the tools that schedule and run pipeline steps, keep this per task: you rerun the failed task and the ones after it, not the ones that already succeeded.

> A checkpoint is a durable record of finished steps. After a crash the job reads it, skips completed work and resumes at the failed step. It is safe because each step writes its output before being marked done, and each step overwrites its output, so rerunning it is idempotent.
