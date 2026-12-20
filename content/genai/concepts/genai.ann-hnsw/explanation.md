**Approximate nearest neighbour (ANN)** search finds the stored vectors closest to a query **without comparing the query to every one**. It accepts a rare miss in exchange for a huge speed-up.

Why care: "why not compare the query to every vector?", "exact vs approximate?" and "how does HNSW work?" are standard vector-search questions.

**Exact search** scores every stored vector. It always finds the true top-k and is fine for a few thousand vectors. At a million vectors, every question costs a million comparisons.

**ANN** checks a small fraction and *almost always* finds the right answers. Its quality is **recall**: the share of the true top-k it returned. Finding 9 of the true 10 is 90% recall.

**HNSW (hierarchical navigable small world)** is the most common ANN index. It is a graph in layers:

- The **bottom layer** holds every vector, each linked to its near neighbours.
- Each **higher layer** holds fewer vectors with longer links, like express roads above local streets.

Search starts at an entry point on the top layer. It **hops greedily**: move to whichever linked neighbour is closer to the query, until none is closer. Then it drops one layer and repeats. Top layers cross the space in big jumps; the bottom layer homes in.

A greedy walk can stop at a point that is only *locally* nearest. So on the bottom layer the search keeps a **list of the best candidates** and explores their neighbours too. A longer list means higher recall but slower search, the main tuning knob. HNSW is fast with high recall, but the links use extra memory.

**IVF (inverted file index)** works differently. It groups the vectors into clusters ahead of time, each with a centre point. A query is compared with the centres first, then searched only inside the nearest few clusters. Probing more clusters raises recall and cost. IVF uses less memory, but a neighbour sitting just across a cluster border can be missed.

Use exact search for small collections and to **measure** an index's recall; tune the ANN knob until recall is high enough for your speed budget.

> "Exact search compares the query with every vector, which is too slow at scale. ANN checks a fraction and almost always finds the true neighbours. HNSW hops greedily from sparse top layers down to the dense bottom layer; IVF searches only the nearest clusters. More effort buys recall."
