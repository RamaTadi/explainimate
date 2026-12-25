A **graph database** stores things as **nodes** and the relationships between them as **edges**, with each node linked directly to its neighbours.

**Why care:** some questions are all about relationships, such as "friends of my friends". A relational database answers them with ever more joins; a graph database answers them by following links.

**The smallest example.** A social network: Ana is friends with Ben and Cara; Ben knows Dev and Eli; Cara knows Fay.

In a relational database the friendships are rows:

```text
friendships
person | friend
Ana    | Ben
Ana    | Cara
Ben    | Dev
...    (millions more rows)
```

"Ana's friends" is one lookup. "Friends of Ana's friends" needs the table **joined with itself** (a self-join):

```sql
SELECT f2.friend
FROM friendships f1
JOIN friendships f2 ON f2.person = f1.friend
WHERE f1.person = 'Ana';
-- Dev, Eli, Fay
```

Each extra hop adds another join, and each join searches the big table again for every row found so far. Three or four hops get slow and hard to write.

**How a graph database does it.** Each person node keeps direct links to its friends. The query starts at Ana and follows her links: that is one **hop**, reaching Ben and Cara. The next hop follows their links to Dev, Eli and Fay. It never looks at the rest of the network. So the work grows with **the neighbours you actually visit**, not with the total number of users.

**When to use one.** Pick a graph database when the relationships are the question:

- social connections and friends of friends,
- fraud rings, where accounts are linked by a shared card, phone or device,
- recommendations: "people who bought X also bought Y".

**When not to.** Simple lookups by id, totals over all records, and very large streams of writes fit relational, key-value or wide-column stores better. Many systems keep their main data elsewhere and copy just the relationships into a graph database.

> A graph database stores relationships as direct links between nodes, so a multi-hop question just follows links and costs what it touches. In SQL each hop is another self-join, so graphs win when relationships are the query.
