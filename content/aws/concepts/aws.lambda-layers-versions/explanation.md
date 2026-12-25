When you change a Lambda function's code, you need a safe way to release it and a fast way to undo it. Versions and aliases give you both.

**Versions.** The function you edit is a working copy called `$LATEST`. When you **publish a version**, Lambda freezes the current code and settings into a numbered snapshot: version 1, then 2, and so on. A version never changes after it is published.

**Aliases.** An **alias** is a named pointer, such as `prod`, to one version. It has its own address (an ARN, Amazon Resource Name), so API Gateway, triggers and other callers invoke `my-fn:prod`, never a version number.

```text
my-fn:prod  ->  version 1     (callers use this name)
publish version 2, then:
my-fn:prod  ->  version 2     (release)
my-fn:prod  ->  version 1     (rollback: just move the pointer back)
```

Why it helps:
- **Release and rollback are pointer moves.** Nothing is rebuilt, and callers change nothing.
- **Gradual release.** An alias can split traffic by weight, for example 90% to version 1 and 10% to version 2. If errors stay low, move to 100%; if not, move back. Sending a small share first is called a **canary release**.
- **Stages.** Separate `dev` and `prod` aliases can point at different versions of the same function.

**Layers** solve a different problem. A **layer** is a zip package of libraries or shared code that several functions attach. Each function's own package then holds only its own code. Two image functions can share one image-processing layer, and updating it means publishing a new layer version and pointing the functions at it.

Rules of thumb: point every trigger at an alias, publish a version for every release, and keep shared dependencies in a layer only when several functions really share them.

> A version is an immutable snapshot of a function; an alias such as prod is a pointer to a version that callers use. Releasing or rolling back is moving the pointer, and weighted aliases allow a canary release. Layers package shared libraries that several functions attach.
