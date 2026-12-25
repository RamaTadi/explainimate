Embeddings are not just for chatbots. Once items are turned into vectors, the same vectors answer many questions, and every one of them is the same question: **what is near what?**

Why care: "name uses of embeddings besides RAG" is a common fresher question, and knowing them helps you pick the right tool in a real product.

**Embed once, reuse many times.** Take a shop's catalogue. An embedding model turns each product description into a vector once, and the vectors are stored. Similar products now sit close together in the embedding space. Here is what you can do with that one map:

| use | the question asked of the map |
|---|---|
| **semantic search** | which items are nearest to the query? |
| clustering | which items form tight groups? |
| recommendations | what is near the things this user liked? |
| duplicate detection | which pairs are almost on top of each other? |

**Semantic search** means search by meaning. The query "something to brew coffee" is embedded with the same model and lands next to the French press, even though no words match. The retrieval step of RAG is exactly this.

**Clustering** groups nearby items without anyone labelling them first. Run it on support tickets and topics such as "login problems" or "refunds" appear on their own.

**Recommendations**: a user bought running shoes. Look at the vectors nearest to them, skip what the user already owns, and suggest trail shoes or sports socks.

**Duplicate detection**: two listings, "Espresso beans 1kg" and "1 kg espresso coffee beans", get almost the same vector. If their similarity is above a chosen threshold, flag them as duplicates.

**Two more.** **Classification**: give a new item the label of its nearest labelled neighbours. **Outlier detection**: an item far from everything else is unusual, such as spam or a broken record.

The one rule for all of them: embed the items and the queries with the same model, because vectors from different models live on different maps.

> "Embeddings turn items into points where nearby means similar, so one set of vectors powers semantic search, clustering, recommendations, duplicate detection, classification and RAG retrieval. Each is a nearest-neighbour question."
