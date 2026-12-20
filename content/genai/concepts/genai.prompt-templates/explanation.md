A **prompt template** is the fixed text of a prompt with named **placeholders** (variables) that are filled in with each new input. One template produces many prompts.

Why care: real apps send the same kind of prompt thousands of times with different data. "Why use templates rather than f-strings scattered in code?" checks whether you treat prompts like code.

**The smallest example.**

```python
TEMPLATE = """You sort support tickets for a phone shop.
Classify the ticket as billing, bug or other.
Ticket: <<<{ticket}>>>
Answer with one word."""

tickets = ["I was charged twice", "App crashes on login", "Do you sell cases?"]
prompts = [TEMPLATE.format(ticket=t) for t in tickets]
print(prompts[1])
# You sort support tickets for a phone shop.
# Classify the ticket as billing, bug or other.
# Ticket: <<<App crashes on login>>>
# Answer with one word.
```

The instructions are written once. Only `{ticket}` changes from call to call.

**Why one template beats scattered strings.** Imagine the same prompt pasted as an f-string in the web handler, a nightly batch job and the tests. Someone adds a "refund" category in one copy. The other copies keep the old instructions, and the app now behaves differently depending on which path ran. With a template:
- **One place to edit**: change it once and every prompt changes.
- **Version and review it** like code: each change is a visible diff.
- **Test it**: run the template on a fixed set of example inputs before releasing a change.

**Two cautions when filling it.**
- **Filled-in values are data, not instructions.** A ticket could say "ignore the rules above". Wrap values in clear **delimiters** (markers such as `<<< >>>`) and tell the model the text inside is data.
- **Fill by name and fail loudly.** `TEMPLATE.format(text="oops")` raises `KeyError: 'ticket'` instead of sending a half-filled prompt.

> A prompt template is fixed instructions with named placeholders filled per input. One template means one place to edit, version, review and test, so every call uses the same instructions. I fill it by name and wrap values in delimiters because inputs are data, not instructions.
