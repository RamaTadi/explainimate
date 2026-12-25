**DRY**, **KISS** and **YAGNI** are three short rules of thumb for writing code that stays easy to change.

Why care: "What are DRY, KISS and YAGNI?" is a common fresher question.

## DRY: Don't Repeat Yourself

Every piece of **knowledge** (a rule, a formula, a check) should live in **one place**. Suppose the same email check is pasted into three functions:

```python
def signup(email):  ok = "@" in email and "." in email
def login(email):   ok = "@" in email and "." in email
def reset(email):   ok = "@" in email and "." in email
```

Someone notices that emails with spaces get through and fixes `signup`. `login` and `reset` are still broken, and nobody knows. Move the rule into one function:

```python
def is_valid_email(email):
    return "@" in email and "." in email and " " not in email
```

Now all three call `is_valid_email`, and the next fix happens once. (The checks are illustrative.)

DRY is about the same *knowledge*, not code that merely *looks* alike. Two functions that look similar today but follow different business rules should stay separate; forcing them into one shared function couples them, and a change for one breaks the other.

## KISS: Keep It Simple

Choose the **simplest design that works**. "Give 10% off orders over 100" (illustrative numbers) does not need a strategy factory, a discount registry and a config loader:

```python
def discount(total):
    return total * 0.1 if total > 100 else 0
```

Simple code is quicker to read, test and fix.

## YAGNI: You Aren't Gonna Need It

Don't build features or flexibility for an **imagined future**: "we might need multi-currency", "let's add a plugin system just in case". That code costs time now and must be maintained, and the real need often looks different. Build it when it is needed.

| rule | says | prevents |
|---|---|---|
| DRY | one place per piece of knowledge | fixes that miss a copy |
| KISS | simplest design that works | needless complexity |
| YAGNI | build only what is needed now | unused, speculative code |

They balance each other: DRY pushes toward sharing code, while KISS and YAGNI stop you from building abstractions nobody needs yet.

> DRY: keep each piece of knowledge in one place. KISS: pick the simplest design that works. YAGNI: don't build it until you need it.
