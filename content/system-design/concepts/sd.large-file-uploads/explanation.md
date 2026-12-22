To upload a big file reliably, send it **straight to object storage, in parts**, instead of pushing it through your own servers in one request.

**Why care:** "How do you upload a 5 GB video?" is a common interview question.

**The naive way and why it breaks.** The app sends the whole video to your API server, which forwards it to storage.
- Your app server spends minutes streaming gigabytes it only passes along, so it cannot serve other users.
- If the connection drops at 90%, the single request fails and the upload starts again from zero.

**Idea 1: a presigned URL.** Your server holds the secret keys for the storage service, and the user's app must never see them. So the app asks your server for permission, and the server returns a **presigned URL**: a link signed with the server's key that allows uploading **one specific file** for a short time, say 15 minutes. The app then uploads directly to storage. Your servers handle a tiny request instead of 5 GB.

**Idea 2: a multipart upload.** The app cuts the file into parts and uploads each part separately:

```text
video.mp4, 5 GB  ->  10 parts of 500 MB
upload 3 parts at a time, in parallel
part 7 fails     ->  retry part 7 only
all parts done   ->  "complete": storage joins them into one file
```

Storage remembers which parts have arrived. A failed part is retried on its own, and if the app crashes it can ask which parts are done and **resume** from there. Parallel parts also finish faster.

**The whole flow.**
1. App: "I want to upload video.mp4." Server checks the user, starts the upload and returns presigned URLs.
2. App uploads the parts directly to storage, in parallel, retrying any that fail.
3. App sends "complete". Storage joins the parts.
4. Storage notifies your server, which records the video in the database and starts processing.

**Small details that matter.** Keep the URLs short-lived and limited to one file. Clean up uploads that never complete, so half-finished parts don't pile up.

> I don't stream big files through the API. The server returns a short-lived presigned URL, the client uploads straight to object storage as a multipart upload in parallel, retries only failed parts, and a final complete call joins them.
