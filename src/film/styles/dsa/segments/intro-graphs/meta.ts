import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'intro-graphs',
  title: 'Meet graphs',
  tagline: 'dots, lines, whole worlds',
  chapterLabel: 'Meet graphs',
  duration: 188,
  notes: [
    {
      at: 0,
      title: 'People you may know',
      body: [
        'How can an app guess a person you have probably met? It does not need any magic. It only needs to know who is friends with whom.',
        'D is not your friend yet, but A and B are friends with both of you. Two shared friends are a strong hint.',
      ],
      realWorld: 'Friend suggestions, "customers also bought" and "songs you may like" all begin with this kind of map: things, and the lines that connect them.',
    },
    {
      at: 32,
      title: 'Nodes and edges',
      body: [
        'A graph is a set of things and the connections between them. A thing is called a node. A connection is called an edge. That is all.',
        '(A bar chart is sometimes called a graph too. This is a different kind.)',
        'Two nodes joined by an edge are neighbours. How many edges a node has is its degree: C has 3, E has 1.',
      ],
      realWorld: 'The node with the highest degree is often the interesting one: the busiest airport, the best-connected person, the crossing where a closed road hurts most.',
    },
    {
      at: 66,
      title: 'One-way streets: directed graphs',
      body: [
        'Friendship goes both ways. If an edge works in both directions, the graph is called undirected.',
        'A link on a web page goes one way only. The home page links to the shop, but the shop does not link back. A graph whose edges have a direction is called directed.',
      ],
      realWorld: 'Search engines discover pages by following links, node after node. A page that many others point to is probably worth showing first.',
    },
    {
      at: 81.4,
      title: 'Paths and cycles',
      body: [
        'Following edges from node to node gives a path. If a path brings you back to where you started, it is called a cycle.',
        'Cycles matter for programs. Without a list of places already visited, a program could go round and round for ever.',
      ],
    },
    {
      at: 100,
      title: 'Weighted graphs: edges with a price',
      body: [
        'Often it matters what an edge costs: minutes, kilometres or money. That number is called the weight of the edge.',
        'The direct flight takes 9 hours. With a stop it is 3 + 4 = 7 hours. So the way with the fewest edges is not always the cheapest way.',
      ],
      realWorld: 'A route planner sees the city like this. Crossings are nodes, streets are edges, and the weight is the time you need right now. When traffic builds up the weights change, and so does your route.',
    },
    {
      at: 140,
      title: 'Small steps reach far',
      body: [
        'If everyone knew 100 different people, then 2 steps would reach 10 thousand people, and 5 steps would reach 10 billion: more than live on Earth.',
        'Real friends overlap a lot, so the true number is smaller. But news, jokes and sadly also viruses spread quickly for this very reason.',
      ],
    },
    {
      at: 155,
      title: 'Graphs in disguise',
      body: [
        'Pull a tangled graph straight and you may find a simple grid. Every cell is a node, and its edges lead up, down, left and right.',
        'We do not even have to store those edges. From the row r and the column c we can work out the neighbours when we need them.',
      ],
      realWorld: 'Photos, game boards and floor plans are all grids. So everything we learn about graphs works on them too.',
    },
    {
      at: 172,
      title: 'What to remember',
      body: [
        'Nodes are things and edges are connections. Edges can have a direction, a weight, both or neither.',
        'Next we use a grid as a graph, and rebuild the paint bucket of a drawing app.',
      ],
    },
  ],
};
