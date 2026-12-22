A ride-hailing app must answer one question thousands of times a second: **which drivers are near this rider?** Computing the distance to every driver in the country would mean scanning millions of rows for every request. A **geospatial index** avoids that: it groups locations by area so a search reads only the nearby ones.

**Geohash: give every map cell a code.** Picture the map divided into a grid. Each cell gets a short string, its **geohash**, built by repeatedly halving the map east/west and north/south and writing down which half the point fell into. Each extra character splits a cell into 32 smaller ones, so a longer code means a smaller cell, and codes that share a prefix lie inside the same bigger cell.

```text
9q8y     a large cell
9q8yy    a smaller cell inside it
9q8yyk   a cell a few blocks across (illustrative)
```

Each driver's location is stored with its cell code, and the code is indexed like any other column. Finding drivers in a cell is then one index lookup, not a scan:

```sql
SELECT id FROM drivers WHERE cell = '9q8yyk';
```

**The boundary problem.** A rider standing near the edge of a cell may have the closest driver just across the border, in the neighbouring cell, with a different code. Searching only the rider's own cell misses that driver. The fix is to search the rider's cell **and its 8 neighbours**, collect the few drivers found, then compute exact distances for just those and sort.

**Quadtrees: cells that adapt to crowding.** A fixed grid has a weakness: a downtown cell may hold thousands of drivers while a rural one holds none. A **quadtree** starts with one square covering the whole map. When a square holds more than a set number of points, it splits into 4 equal squares, and each of those splits again if it is still crowded. Dense areas end up with many small squares, empty areas stay as a few big ones, so every square holds a manageable number of points. A search walks down the tree to the rider's square and checks it and its neighbours, as with geohash.

**In practice**, drivers move every few seconds, so the index usually lives in memory and is updated on each location ping.

> Split the map into cells and index each point by its cell: a geohash code for a fixed grid, or a quadtree that splits crowded squares. To find nearby points, look up the rider's cell plus its neighbours, then sort those few candidates by exact distance.
