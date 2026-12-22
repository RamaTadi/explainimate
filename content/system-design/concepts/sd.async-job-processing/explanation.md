A **background job** is slow work that runs outside the request: the server replies at once, and a separate process finishes the work later.

Why care: some tasks take minutes, such as encoding a video, building a report or sending ten thousand emails. "How would you handle a long-running task?" is a classic interview question.

**Doing it inside the request.** A user uploads a video and the web server encodes it before replying. The user stares at a spinner for minutes, the request may hit a timeout, and that server is busy the whole time instead of serving other users.

**Doing it in the background.**

```python
def upload(video):
    path = save_file(video)
    job_id = db.insert_job(path, status="queued")
    queue.send({"job_id": job_id})
    return 202, {"job_id": job_id, "status": "queued"}

def worker():
    while True:
        msg = queue.receive()
        db.set_status(msg["job_id"], "processing")
        encode(msg["job_id"])
        db.set_status(msg["job_id"], "done")
        queue.ack(msg)
```

The web server only saves the file, records a job row and puts a small message on a **job queue**. It replies `202 Accepted`, which means "received, not finished yet", with the job id. A **worker**, a separate process that loops forever, takes the message off the queue and does the encoding. The client checks progress with `GET /jobs/42`, which simply reads the status row, or is told by a notification when the job is done.

**What you gain.**
- The request path stays fast, whatever the job costs.
- A burst of uploads just makes the queue longer. Add workers to drain it faster, without touching the web servers.
- If a worker crashes mid-job, it never sent the **ack** (the "I finished this message" signal), so the queue gives the job to another worker.

**What you must handle.** Because a job can be handed out again, it may run twice, so make it **idempotent**: safe to repeat, for example by writing the output to a fixed path for that job id. Give jobs a retry limit, and park jobs that keep failing somewhere for a human to look at.

> For long tasks I reply immediately with a job id, enqueue the work, and let workers process it in the background, updating a status the client can poll or be notified about. Jobs are idempotent because a crashed worker's job is redelivered.
