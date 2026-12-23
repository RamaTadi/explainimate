Git has three "undo" commands, and each undoes something different. **reset** moves your branch back in history, **revert** adds a new commit that cancels an old one, and **restore** throws away edits you have not committed.

Why care: "reset vs revert?" and "how do you undo a pushed commit?" are common interview questions, and the wrong choice can break your teammates' copies.

Say commit C on `main` broke something:

```bash
A - B - C          main    (C is bad)

git reset --hard HEAD~1   # main -> B; C drops out of history
git revert C              # adds R, a commit that undoes C
                          # A - B - C - R   main
```

`HEAD~1` means "one commit before the current one".

**reset** moves the branch label back to an earlier commit. C is no longer part of `main`: history has been **rewritten**. A **mode** says what happens to C's changes. `--soft` keeps them staged, ready to commit again. `--mixed`, the default, keeps them in your files but unstaged. `--hard` throws them away.

**revert** creates a **new commit** R that makes the exact opposite change of C. Nothing is removed; the branch only moves forward. The bad commit stays visible in history, together with its fix.

That difference decides which to use. If C is still only on your laptop, reset is clean and simple. If C has been **pushed** and teammates have pulled it, use revert: they just pull one more commit. Resetting a pushed branch needs a **force push**, an overwrite of the server's history, and leaves everyone else holding commits that no longer exist there.

**restore** works before anything is committed. `git restore app.py` discards your edits and returns the file to its last committed version (or the staged one, if you staged it). `git restore --staged app.py` unstages the file but keeps your edits.

> reset moves the branch back and rewrites history, so I only use it on unpushed commits; its mode decides whether the changes are kept. revert adds a new commit that undoes the old one, so it is safe on shared branches. restore discards uncommitted edits.
