**CI/CD** is the automatic path every pipeline change takes from a laptop to production, with checks that stop broken code on the way.

Why care: "How do you deploy pipeline code safely?" is a common interview question. "I copy the file to the server" is the answer that fails.

**Version control first.** All pipeline code lives in **git**, a version control system that records every change: SQL models, Python transforms, DAG files (which define the order of tasks), configuration. Nobody edits production by hand.

**The path of one change.**

1. You change a transform on a **branch**, your own copy of the code.
2. You open a **pull request**: a request to merge your branch into `main`, the version production runs.
3. The pull request triggers **CI**, continuous integration: checks that run automatically on every change.

```text
on every pull request:
  lint the code
  run the unit tests
  load every DAG file (no import errors)
  build the changed models on sample data, run data tests
```

4. A teammate reviews the change.
5. After merge, **CD**, continuous delivery, deploys automatically: first to staging, then to production.

**Why it is safe.** If any check fails, the **merge is blocked**. The broken change waits on its branch, and production keeps running the last good version. You push a fix, the checks run again, and only green changes go through.

The data-specific part: CI runs models against a separate **CI schema**, a throwaway set of tables. It never writes to production tables.

**Rolling back.** If a bad change slips through, you **revert** the commit. That makes a new commit that undoes it, and it deploys through the same path. But reverting code does not undo data. Rows the bad version already wrote must be fixed, usually by rerunning the affected dates with the good code. That is safe only if the tasks can be rerun without duplicating data.

> All pipeline code is in git. Each change goes through a pull request where CI runs lint, unit tests and data tests on a CI schema; a failure blocks the merge. CD deploys to staging, then production. Rollback is a revert, plus a backfill for bad data.
