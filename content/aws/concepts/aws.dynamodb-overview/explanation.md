**DynamoDB** is AWS's fully managed **key-value** database: you store items and fetch them back by their key, and AWS runs all the machines.

**Why care:** "RDS or DynamoDB?" is one of the most common AWS interview questions, and the answer is a trade-off, not a winner.

**The parts.**
- A **table** is a named collection, such as `users`.
- An **item** is one record in it, like a row.
- An **attribute** is one named value inside an item, such as `name: "Asha"`.
- The **primary key** is the attribute (or pair of attributes) that identifies each item. It is the only thing every item must have.

So items in one table can have different attributes. There is no fixed list of columns.

```python
import boto3
table = boto3.resource("dynamodb").Table("users")
table.put_item(Item={"user_id": "42", "name": "Asha", "plan": "pro"})
table.put_item(Item={"user_id": "7", "name": "Ravi", "phone": "555-0101"})
print(table.get_item(Key={"user_id": "42"})["Item"])
# {'user_id': '42', 'name': 'Asha', 'plan': 'pro'}
```

**Why lookups stay fast.** DynamoDB uses the key to work out exactly which machine holds the item, so it goes straight there. A lookup by key takes a few milliseconds whether the table has a thousand items or billions. When the table grows, AWS adds machines; you never pick a server size.

**What you give up.** There are no joins, and an efficient read must go through the key. "All users on the pro plan" is not a quick question unless you designed for it. With DynamoDB you list the **access patterns** first (the exact questions the app asks) and shape the table around them.

**RDS, by contrast,** runs a relational database such as PostgreSQL on an instance you size. It gives fixed tables, joins and any ad-hoc SQL question, but scaling writes usually means a bigger instance.

**Rule of thumb:** huge or spiky traffic with simple, known lookups (sessions, carts, profiles) suits DynamoDB. Relational data with flexible queries and reporting suits RDS.

> DynamoDB is a managed key-value store: tables of items with flexible attributes, fetched by key in milliseconds at any scale. It trades joins and ad-hoc queries for predictable speed, so you design around known access patterns; RDS keeps SQL flexibility.
