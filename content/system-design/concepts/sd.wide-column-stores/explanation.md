A **wide-column store** keeps data as rows found by a **row key**, where each row holds its own set of columns, sorted by column name. Cassandra is a well-known example.

**Why care:** it handles enormous write volumes, such as chat messages, events or sensor readings, but only if you design your tables around the questions you will ask.

**The smallest example.** A chat app stores messages with the chat id as the row key and the message time as the column name:

```text
row key    columns (sorted by name)
chat:42    10:00="hi"   10:01="hey!"   10:05="lunch?"
chat:7     09:12="ok"
chat:99    11:30="yo"   11:31="sup"
```

Rows don't share a fixed column list. `chat:7` stores one column and `chat:42` stores three, with no empty slots. That is why the layout is called **sparse**. Related columns can be grouped into a **column family**, which is stored together on disk, so a read of messages skips the chat info.

**How it works.** The data is spread over a **cluster**, a group of machines called **nodes**. The store hashes the row key (turns it into a number) to choose the node that owns the row, so a whole row lives on one node.

- **Writes are appends.** A new message is added to the end, with no read first and no rearranging. Adding nodes adds write capacity.
- **Reads by row key are fast.** "Latest 3 messages of chat 42" goes to one node and reads one sorted slice of columns.
- **Other questions are slow.** "All messages sent by alice, in any chat" has no row key in it, so every node must scan every row.

**The rule of thumb: one table per query.** If you also need messages by user, create a second table keyed by user id and write each message to both tables. Cheap writes make the copy affordable. Avoid a wide-column store when you need flexible, unplanned queries, joins across tables, or transactions that change many rows together.

> A wide-column store maps a row key to sparse columns kept sorted, spread over many nodes by that key. It excels at huge write volumes read by key and range, so you model one table per query and avoid it for ad-hoc queries and joins.
