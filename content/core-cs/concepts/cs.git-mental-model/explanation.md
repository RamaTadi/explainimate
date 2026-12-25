Git keeps your project in **three areas**, and a branch is just a **movable label** on a commit. Most Git commands make sense once you see these two ideas.

Why care: "Working directory vs staging vs repository?" is a common question, and this picture explains what `add`, `commit` and branches really do.

The three areas:

- The **working directory**: the files you actually edit.
- The **staging area** (also called the index): the snapshot the next commit will contain.
- The **repository**: every commit Git has saved.

```
$ git add app.py          # copy this change into the staging area
$ git commit -m "Fix total"   # save the staged snapshot as a commit
$ git switch -c feature   # new branch label here, and move onto it
```

How it moves:

1. You edit `app.py`. Only the working directory changes; Git has saved nothing.
2. `git add` copies the change into the staging area. Staging lets you choose exactly what goes into the next commit.
3. `git commit` saves the staged snapshot as a **commit**. Each commit stores a full snapshot plus a pointer to its **parent**, the commit before it. So history is a chain: C1 ← C2 ← C3.

Now branches. A **branch** is not a copy of your files. It is a name that points at one commit, like `main` → C3. **HEAD** is Git's marker for "the branch you are on now".

When you commit, two things happen. The new commit's parent is the commit your current branch points to. Then **only that branch's label moves** forward to the new commit.

So after `git switch -c feature`, both `main` and `feature` point at C3, and HEAD is on `feature`. Commit again: C4 is created, `feature` moves to C4, and `main` stays at C3. That is how two lines of work stay apart, and why creating a branch is instant: Git only writes a new label.

None of this touches other computers. Sharing happens separately with `push`, `fetch` and `pull`.

> Changes move from the working directory, through `git add` into the staging area, and `git commit` saves them in the repository as a commit pointing to its parent. A branch is a movable label on a commit; HEAD marks the current branch, and only it moves on commit.
