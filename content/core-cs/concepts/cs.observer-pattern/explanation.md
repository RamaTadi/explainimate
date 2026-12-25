The **observer pattern** lets one object tell many others when it changes, without knowing who they are. The object that changes is the **subject**; the objects that want to hear about it are **observers**.

Why care: "What is the observer pattern? Give an example" is a frequent design-pattern question, and event listeners in every UI work this way.

```python
class Channel:
    def __init__(self):
        self.subscribers = []          # functions to call later

    def subscribe(self, fn):
        self.subscribers.append(fn)

    def publish(self, video):
        for fn in self.subscribers:    # tell everyone on the list
            fn(video)

def email(v): print("email:", v)
def phone(v): print("phone:", v)

ch = Channel()
ch.subscribe(email)
ch.subscribe(phone)
ch.publish("Git basics")
# email: Git basics
# phone: Git basics
```

How it works:

1. Each observer **subscribes**: it hands the subject something to call, here a function.
2. The subject only stores it in a list.
3. When the subject changes, it loops over the list and calls every observer with the news.

The subject knows nothing about email or phones. It only knows "a list of functions that take a video". So you can add an `sms` observer later just by subscribing it. The `Channel` class does not change. This loose link between the two sides is the whole point.

Observers can also **unsubscribe**, which removes them from the list. Forgetting to do that is the classic bug. The subject still holds a reference to the observer, so it keeps being called after it should be gone, and it can never be freed from memory.

Two smaller cautions: observers run one after another, in the order they subscribed, so a slow observer delays the rest. And an error raised in one can stop the loop before later observers are told.

> The observer pattern is a one-to-many link: a subject keeps a list of observers and notifies each one when it changes, without knowing who they are. Observers subscribe and unsubscribe themselves; forgetting to unsubscribe leaks them.
