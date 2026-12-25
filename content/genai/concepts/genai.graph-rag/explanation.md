**Graph RAG** retrieves by following connections instead of by text similarity. An LLM first turns documents into a **knowledge graph**: dots for things (people, projects, places), called **entities**, joined by labelled arrows for how they relate.

Why care: "when does a knowledge graph beat vector search?" is a senior RAG question. The answer is **multi-hop** questions, ones that need two or more facts chained together.

**Where vector search stalls.** Ask "Which office does the lead of Project Atlas work in?" The handbook has:

- chunk 1: "Project Atlas is led by Meera Rao."
- chunk 2: "Meera Rao works in the Pune office."

Vector search finds chunk 1 because it mentions Atlas and leading. Chunk 2 never mentions Atlas or projects, so it scores low and is missed. The model gets half the chain and cannot answer.

**Building the graph.** An LLM reads every chunk and extracts **triples**: (entity, relation, entity), each remembering its source chunk.

```python
triples = [
    ("Project Atlas", "led_by", "Meera Rao"),     # from chunk 1
    ("Meera Rao", "works_in", "Pune office"),     # from chunk 2
    ("Project Atlas", "launched_in", "March"),    # from chunk 3
]

def follow(entity, relation):
    return [obj for subj, rel, obj in triples if subj == entity and rel == relation]

lead = follow("Project Atlas", "led_by")[0]
print(lead, "->", follow(lead, "works_in")[0])
# Meera Rao -> Pune office
```

**Answering.** Find the entity in the question, Project Atlas, and follow the edges the question needs: led_by, then works_in. The facts on that path and their source chunks go into the prompt, so the answer "Pune" can cite both chunks. Graphs also help with relationship questions ("who reports to whom?") and questions that summarise across many documents.

**The costs.**

- **Extraction is expensive**: an LLM call over every document.
- **Extraction makes mistakes**, and a wrong or missing edge silently breaks answers.
- **The same thing has many names** ("Meera Rao", "M. Rao") and must be merged into one node.
- **The graph must be rebuilt** as documents change.

Most questions need one fact, which vector search handles well, so graphs are usually added *alongside* it.

> "Graph RAG extracts entities and relations into a knowledge graph with an LLM, then answers by following edges. It beats vector search on multi-hop questions whose facts sit in chunks that don't resemble the question, at the cost of expensive, error-prone extraction and upkeep."
