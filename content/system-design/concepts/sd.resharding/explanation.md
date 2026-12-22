**Resharding** means changing how data is split across shards while the database keeps answering requests. A shard is one database server that holds one slice of the rows. You reshard when a shard gets too full or too busy and you add a new one to take part of its load.

Why care: you cannot switch the site off for hours to move data. "How do you add a shard without downtime?" is a classic follow-up to sharding.

**First, move as little as possible.** With `hash(key) % N`, going from 4 to 5 shards changes the home of about 80% of keys. With consistent hashing, or by splitting one key range in two, only the keys the new shard takes over move.

Every request finds its shard through the **shard map**, a small table of which shard owns which keys:

```text
before:  0-499 → A    500-999 → B
after:   0-249 → A    250-499 → C    500-999 → B
```

**Then move them while serving, in four phases:**

1. **Copy.** Create the empty shard C. Copy the rows for 250-499 from A in the background, a batch at a time. The map still says A, so A keeps serving every read and write.
2. **Catch up.** Writes keep landing on A during the copy. A's **change log**, its ordered list of every change, is replayed onto C until C is only moments behind.
3. **Flip.** Pause writes for that range for a moment, apply the last changes, then point the map at C. Requests for 250-499 now go to C.
4. **Clean up.** Check the copy, for example by comparing row counts, then delete the moved rows from A.

**Order is everything.** Flip before C has caught up and the writes A received but never replayed are lost. Delete from A before checking and you lose your way back. Until the flip, A is the only owner, so any problem can be undone by throwing C away.

> To reshard live, I copy the moving key range to the new shard in the background, replay the old shard's change log until the copy catches up, briefly pause writes, flip the shard map, and only then delete the old rows.
