Designing a **REST** API comes down to three choices: what the URLs name, which HTTP method each request uses, and which status code each response returns. Interviewers often ask for exactly this, for a blog.

**1. URLs name things (resources), never actions.** A **resource** is a thing the API manages, such as a post or a comment. Use plural nouns:

```text
/posts              the collection of all posts
/posts/42           one post, with id 42
/posts/42/comments  the comments that belong to post 42
```

Avoid verbs like `/getPosts` or `/deletePost?id=42`. They multiply into one URL per action and every API ends up different.

**2. The HTTP method says the action.**

```text
GET    /posts      list posts
POST   /posts      create a post (the data goes in the request body)
GET    /posts/42   read post 42
PATCH  /posts/42   change some fields of post 42
DELETE /posts/42   remove post 42
```

`PUT /posts/42` also exists: it replaces the whole post rather than some fields.

**3. The status code says what happened.** It is a three-digit number at the top of every response. Learn the families first:

- **2xx: it worked.** `200 OK` (here is the data), `201 Created` (a new post exists; the response says where, such as `/posts/43`), `204 No Content` (done, nothing to send back, typical after a delete).
- **4xx: the client made a mistake.** `400 Bad Request` (the input is invalid, such as a missing title), `404 Not Found` (no post 99). Sending the same request again will fail again; the client must fix it.
- **5xx: the server failed.** `500 Internal Server Error`. Not the client's fault; trying again later may work.

**Why this matters.** When every API follows the same pattern, a developer who sees `/posts/42` can guess the rest without reading documentation. Correct status codes let client code react automatically: show "not found", highlight the bad field, or retry only on 5xx.

Always pair a 4xx with a short message saying what was wrong, such as `{"error": "title is required"}`.

> Name resources with plural nouns (`/posts`, `/posts/42`), let the HTTP method be the verb, and report outcomes with status codes: 201 for created, 400 for invalid input, 404 for missing, 5xx for server failures.
