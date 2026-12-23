**Merge** and **rebase** both combine two branches that have moved apart. Merge ties them together with one new commit; rebase moves your commits so they sit on top of the other branch.

Why care: it is one of the most common Git interview questions, and using rebase on the wrong branch can confuse a whole team.

Picture this history. You branched `feature` from `main` at commit B. Since then a teammate added C to `main`, and you added D and E to `feature`:

```bash
A - B - C          main
     \
      D - E        feature
```

**Merge** (`git switch main`, then `git merge feature`) creates a **merge commit** M whose two **parents** (the commits it comes from) are C and E:

```bash
A - B - C - M      main
     \     /
      D - E        feature
```

Nothing existing changes. The history is honest: it shows the two lines of work happened in parallel. The cost is a branching graph full of merge commits.

**Rebase** (`git switch feature`, then `git rebase main`) takes the commits that only `feature` has, D and E, and **replays** each one on top of C:

```bash
A - B - C - D' - E'   feature
```

D' makes the same change as D, but it has a different parent, so it is a **new commit with a new ID**. The old D and E are abandoned. Now `main` can **fast-forward**: its label simply moves forward to E', with no merge commit. History is one straight line.

**The golden rule: never rebase commits other people already have.** If you pushed `feature` and a teammate pulled it, their copy still holds the old D and E. When they pull your rebased branch, Git sees two different histories, and the same changes show up twice.

Rule of thumb: rebase your own local work to tidy it before sharing; merge branches that others use.

> Merge adds a merge commit with two parents and rewrites nothing, so it is safe on shared branches but makes history non-linear. Rebase replays my commits on top of the other branch as new commits, giving a linear history, so I only rebase work nobody else has.
