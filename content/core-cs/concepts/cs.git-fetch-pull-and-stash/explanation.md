Your copy of a repository does not update itself. Four commands move work between places: **fetch** and **pull** bring in other people's commits, **stash** puts your unfinished edits aside, and **cherry-pick** copies a single commit.

Why care: "fetch vs pull?" and "what is stash?" are standard fresher questions, and mixing them up is how people lose edits.

The **remote** is the shared copy of the repository on a server, usually named `origin`. Your clone keeps a **remote-tracking branch**, `origin/main`: your local note of where the remote's `main` was the last time you checked.

```bash
git fetch            # download new commits, move origin/main only
git pull             # git fetch + merge origin/main into main
git stash            # shelve uncommitted edits, clean the files
git stash pop        # bring the edits back
git cherry-pick f3a1 # copy commit f3a1 onto this branch
```

**fetch** asks the remote for commits you don't have, downloads them, and moves `origin/main`. Your own `main` and your files stay exactly as they were. That makes fetch always safe: you can look at the new work (`git log main..origin/main`) before taking it.

**pull** is fetch followed by a **merge** of `origin/main` into your current branch (or a rebase, if you ask for one). It changes your branch and your files. If both sides have new commits it creates a merge commit, and it can stop on a **conflict**: the same lines changed on both sides.

**stash** helps when you have uncommitted edits. If the incoming commits touch the same files, Git refuses to pull rather than overwrite your work. `git stash` saves the edits on a stack and resets the files to the last commit. After the pull, `git stash pop` reapplies them on top of the new code.

**cherry-pick** takes one commit from any branch and replays its change on your branch as a new commit, for example to bring a single bug fix across without merging the whole branch.

> git fetch downloads new commits and only moves origin/main, so it is safe. git pull is fetch plus a merge into my branch. git stash shelves uncommitted edits so I can pull on a clean tree, and stash pop restores them.
