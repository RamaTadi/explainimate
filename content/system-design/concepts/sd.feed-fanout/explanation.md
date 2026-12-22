A social app's **home feed** is the list of recent posts from everyone you follow. The design question is *when* to build it: when someone posts, or when someone opens the app. Copying one post to many places is called **fan-out**.

**Fan-out on write (push).** Each user has a precomputed feed: a short list of post ids, newest first, kept in a cache (fast memory store). When Ana posts, the post id goes onto a message queue, and a background worker adds it to the feed of each of her followers.

```text
Ana posts p9 -> queue -> worker -> Bo's feed:  [p9, p5, p2]
                               -> Cy's feed:  [p9, p7, p3]
                               -> Di's feed:  [p9, p6, p1]
```

Reading is now cheap: opening the app is one lookup of one ready list. The cost moved to writing: one post makes one feed write per follower.

**The celebrity problem.** If Zed has 30 million followers, one post means 30 million feed writes. The queue backs up, and followers see the post late.

**Fan-out on read (pull).** Keep no precomputed feeds. When Bo opens the app, the server fetches the latest posts from each account he follows and merges them by time. Writing is cheap (store the post once), but every read does one fetch per followed account, and a popular app does far more reads than writes.

**The hybrid.** Push for ordinary accounts, pull for celebrities. Ana's posts are pushed into her followers' feeds as before. Zed's posts are not pushed; when Bo opens the app, the server takes his precomputed feed, fetches the few celebrities he follows, and merges the two lists. Each read pays only a handful of extra fetches, and no single post triggers millions of writes.

| | Push (on write) | Pull (on read) |
|---|---|---|
| Post costs | one write per follower | one write |
| Read costs | one list lookup | one fetch per followed account |
| Hurts when | an author has millions of followers | a reader follows many accounts |

The right choice depends on which side is heavier. Most feeds are read far more than they are written, which is why push is the default and pull is kept for the accounts where push breaks.

> Fan-out on write pushes each post into followers' precomputed feeds, so reads are one lookup but celebrity posts cost millions of writes. Fan-out on read merges at read time. Real systems use a hybrid: push normal accounts, pull celebrities and merge.
