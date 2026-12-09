**Machine learning (ML)** is a way of building software where the computer learns the rules from examples, instead of a person writing them.

Why care: it is the first interview question in any ML round, and a good answer also says when *not* to use ML.

**Traditional programming:** rules + data → answers. To filter spam, you write rules such as:

```python
def is_spam(text):
    return "FREE" in text.upper()

print(is_spam("Fr3e prize!!"))       # False  (missed)
print(is_spam("free for lunch?"))    # True   (false alarm)
```

The rule misses a disguised spam and flags a friend. You add more rules, and more, and spammers keep changing tricks. For many real problems nobody can write the full rule list.

**Machine learning:** data + answers → rules. You collect many emails, each labelled with the right answer (spam or not spam). A **learning algorithm** searches for a rule that matches those answers. What it produces is called a **model**: a program whose behaviour was learned rather than written. You then give the model new emails it has never seen, and it predicts an answer, often as a probability ("0.97 spam").

Three ideas follow from this:

- **A model is only as good as its examples.** If the examples are few, wrong or unlike real emails, the learned rules are too.
- **The goal is new data.** Doing well on the training examples is easy; doing well on emails the model has never seen is what counts. That is called **generalisation**.
- **When the world changes, retrain.** When spammers invent a new trick, you label examples of it and train again, rather than rewriting code.

**When to use ML:** the rules are too many or unknown (spotting fraud, recognising faces), you have lots of examples with answers, and patterns shift over time. **When not to:** a few exact rules already work (tax calculation, sorting), there is no data, or every answer must be guaranteed correct and explainable line by line.

> Traditional programming turns rules plus data into answers; machine learning turns data plus answers into rules. The learned model predicts on new data, is only as good as its examples, and is retrained when patterns change.
