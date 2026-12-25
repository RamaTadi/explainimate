Many sources only share data through an **API** (application programming interface): a web address your code calls over HTTP, getting JSON back. Ingesting from one means calling it many times, politely, and surviving its errors.

Why care: "How would you ingest a paginated REST API?" is a standard question. A good answer covers **pagination**, **rate limits** and **retries**.

**Pagination.** An API never returns a million rows at once. It returns a **page**, say 100 rows, plus a **cursor**: a bookmark you send back to get the next page. You loop until the cursor is empty.

**Rate limits.** The API allows only so many calls per second or minute. Go faster and it answers **429 Too Many Requests**, often with a `Retry-After` header saying how many seconds to wait.

**Retries with backoff.** On a temporary failure, wait and try again. **Exponential backoff** doubles the wait each time (1, 2, 4, 8 seconds) and gives up after a few tries.

```python
import time, requests

def fetch_all(url):
    rows, cursor = [], None
    while True:
        for attempt in range(5):
            r = requests.get(url, params={"limit": 100, "cursor": cursor}, timeout=30)
            if r.status_code == 429 or r.status_code >= 500:
                time.sleep(int(r.headers.get("Retry-After", 2 ** attempt)))
                continue                  # temporary: wait, try again
            r.raise_for_status()          # 400, 401...: permanent, stop
            break
        else:
            raise RuntimeError("still failing after 5 tries")
        page = r.json()
        rows += page["data"]
        cursor = page.get("next_cursor")
        if not cursor:
            return rows
```

**Retry only what can heal.** 429, server errors (5xx) and timeouts are temporary. 400 Bad Request or 401 Unauthorized will fail the same way every time, so stop and alert.

**Make it restartable.** In a real pipeline, save each page raw to a landing area as it arrives, together with its cursor. A crash on page 40 then resumes at page 40, not page 1. Rows can shift between pages while you read, so deduplicate by id afterwards. On later runs, ask only for records changed since the last run, if the API offers a filter for that.

> I loop over pages with the cursor, save each page raw, and stop when the cursor is empty. On 429 or 5xx I wait, honouring Retry-After or exponential backoff, with a retry cap. Permanent errors fail fast, and saved cursors make the job resumable.
