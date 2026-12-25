'use client';
import { Fragment } from 'react';
import { Box, CodeBlock, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the question accent · metadata fields and the filter info · the similarity scores ink
 *   chunks returned that are right success · chunks returned that are wrong danger
 * Similarity scores are illustrative; which rows pass the filter is exact.
 */

interface Chunk { id: string; text: string; country: string; year: number; sim: number }
const CHUNKS: readonly Chunk[] = [
  { id: 'c1', text: 'Allowance: $75 per day', country: 'US', year: 2025, sim: 0.91 },
  { id: 'c2', text: 'Allowance: INR 4,000 per day', country: 'IN', year: 2025, sim: 0.89 },
  { id: 'c3', text: 'Allowance: INR 3,000 per day', country: 'IN', year: 2022, sim: 0.88 },
  { id: 'c4', text: 'Allowance: $60 per day', country: 'US', year: 2022, sim: 0.87 },
  { id: 'c5', text: 'Flight booking portal', country: 'IN', year: 2025, sim: 0.74 },
  { id: 'c6', text: 'Office canteen menu', country: 'IN', year: 2025, sim: 0.2 },
];
const passes = (c: Chunk) => c.country === 'IN' && c.year === 2025;
const TOP3 = CHUNKS.slice(0, 3); // already sorted by similarity
const PRE3 = CHUNKS.filter(passes).slice(0, 3);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const table = s <= 3;
  const filtered = c.during(2, 3);

  const hl: Record<number, Tone> = {};
  if (s === 1) Object.assign(hl, { 0: 'danger', 1: 'success', 2: 'danger' });
  if (s === 3) Object.assign(hl, { 1: 'success', 4: 'success' });
  const dim = filtered ? CHUNKS.map((ch, i) => (passes(ch) ? -1 : i)).filter((i) => i >= 0) : [];
  if (s === 3) dim.push(5);

  return (
    <>
      <SceneTitle sub="restrict the search to chunks whose fields match">Metadata filtering</SceneTitle>

      <Box x={500} y={178} w={560} h={64} label={'"What is the travel allowance?"'} sub="asked by an employee in India, 2025" labelSize="sm" tone="accent" fill="soft" show={table} />

      <Table
        columns={['id', 'chunk text', 'country', 'year', 'similarity']}
        rows={CHUNKS.map((ch) => [ch.id, ch.text, ch.country, ch.year, ch.sim.toFixed(2)])}
        rowKeys={CHUNKS.map((ch) => ch.id)}
        x={40}
        y={240}
        colW={[60, 460, 130, 110, 160]}
        rowH={52}
        highlightRows={hl}
        highlightCols={s === 0 || filtered ? { 2: 'info', 3: 'info' } : s === 1 ? { 4: 'ink' } : {}}
        dimRows={dim}
        show={table}
      />
      <Label x={960} y={620} anchor="end" size="xs" tone="faint" show={s <= 1}>similarity illustrative</Label>
      <Label x={500} y={665} size="sm" tone="info" wrap={880} show={s === 0} delay={0.6}>metadata: facts about each chunk, stored next to its vector</Label>
      <Label x={500} y={665} size="sm" weight={650} tone="danger" wrap={880} show={s === 1} delay={0.8}>plain top-3: the US figure ranks first, and last year's policy sneaks in</Label>

      {/* the filter */}
      <Box x={500} y={680} w={600} h={56} label={'where country == "IN" and year == 2025'} labelSize="sm" mono tone="info" fill="soft" show={filtered} />
      {s === 2 && <Travel key="flt" path={[[500, 650], [500, 630], [870, 630], [870, 600]]} tone="info" w={22} h={22} duration={1} delay={0.3} absorb />}
      <Label x={500} y={628} size="sm" weight={650} tone="success" show={s === 3} delay={0.6}>similarity runs only over matching chunks: c2, then c5</Label>

      {/* after vs during */}
      <Swimlane x={30} y={150} w={460} h={520} title="Filter AFTER the search" sub="top-3 first, then drop mismatches" tone="danger" active={s === 4} show={s === 4} />
      <Swimlane x={510} y={150} w={460} h={520} title="Filter DURING the search" sub="top-3 among matching chunks only" tone="success" active={s === 4} show={s === 4} delay={0.2} />
      {TOP3.map((ch, i) => {
        const ok = passes(ch);
        return (
          <Fragment key={`a-${ch.id}`}>
            <Box x={260} y={280 + i * 90} w={400} h={64} label={`${ch.id} ${ch.country} ${ch.year}`} labelSize="sm" mono tone={ok ? 'success' : 'danger'} fill="soft" show={s === 4} delay={0.4 + i * 0.2} opacity={ok ? 1 : 0.35} />
            <Label x={440} y={280 + i * 90} anchor="end" size="sm" weight={650} tone="danger" show={s === 4 && !ok} delay={1.6}>dropped</Label>
          </Fragment>
        );
      })}
      <Label x={260} y={590} size="md" weight={650} tone="danger" show={s === 4} delay={2.2}>1 result left</Label>
      <Label x={260} y={635} size="xs" tone="muted" wrap={420} show={s === 4} delay={2.4}>a stricter filter can leave zero</Label>
      {PRE3.map((ch, i) => (
        <Box key={`b-${ch.id}`} x={740} y={280 + i * 90} w={400} h={64} label={`${ch.id} ${ch.country} ${ch.year}`} labelSize="sm" mono tone="success" fill="soft" show={s === 4} delay={0.6 + i * 0.2} opacity={ch.sim < 0.5 ? 0.5 : 1} />
      ))}
      <Label x={740} y={590} size="md" weight={650} tone="success" show={s === 4} delay={2.2}>3 valid results</Label>
      <Label x={740} y={635} size="xs" tone="muted" wrap={420} show={s === 4} delay={2.4}>c6 scores low: a minimum score still helps</Label>

      <CodeBlock
        x={20}
        y={170}
        w={960}
        size="xs"
        lineH={36}
        code={'chunks = [\n    {"text": "Allowance: $75 per day", "country": "US", "year": 2025},\n    {"text": "Allowance: INR 4,000 per day", "country": "IN", "year": 2025},\n    {"text": "Allowance: INR 3,000 per day", "country": "IN", "year": 2022},\n]\n\nallowed = [c for c in chunks\n           if c["country"] == "IN" and c["year"] == 2025]\nprint([c["text"] for c in allowed])\n# [\'Allowance: INR 4,000 per day\']\n\n# a vector database does both in one call, e.g.\n# store.search(q_vec, k=3, where={"country": "IN", "year": 2025})'}
        highlight={s === 5 ? [7, 8] : []}
        show={s === 5}
      />

      {/* common filters */}
      {[
        ['user or team', 'only documents this user may read'],
        ['date', '"latest policy" questions'],
        ['source or product', 'one product\'s manuals'],
        ['language', 'answer from Hindi docs for Hindi users'],
      ].map(([k, v], i) => (
        <Fragment key={k}>
          <Box x={230} y={230 + i * 100} w={320} h={70} label={k} labelSize="sm" tone="info" fill="soft" show={s === 6} delay={i * 0.3} />
          <Label x={420} y={230 + i * 100} anchor="start" size="sm" tone="muted" show={s === 6} delay={0.15 + i * 0.3}>{v}</Label>
        </Fragment>
      ))}
      <Label x={500} y={660} size="sm" weight={650} wrap={860} show={s === 6} delay={1.6}>Store the fields at indexing time, or you cannot filter on them later</Label>

      <Box x={500} y={410} w={860} h={260} tone="accent" fill="soft" show={c.at(7)} />
      <Label x={500} y={335} size="md" weight={650} wrap={780} show={c.at(7)}>Narrow by fields, then search by meaning</Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={780} show={c.at(7)} delay={0.2}>
        Each chunk is stored with metadata such as country, date, source or owner; the query passes a filter so similarity search runs only over matching chunks. Filter during the search, or top-k can come back short or empty.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Narrow, then search',
  steps: [
    { caption: 'An employee in India asks "What is the travel allowance?" Every chunk is stored with **metadata**, facts about the chunk such as its country and year, next to its vector.', duration: 11000 },
    { caption: 'Plain similarity search ranks by meaning only. All four allowance chunks mean nearly the same thing, so the US figure ranks first and last year\'s policy sneaks into the top 3. **Similarity cannot tell which country or year a text belongs to.**', duration: 14500 },
    { caption: 'Add a **filter**: country is IN and year is 2025. Every chunk that does not match is excluded before similarity is even considered.', duration: 10500 },
    { caption: 'Similarity now runs only over the matching chunks. The Indian 2025 allowance ranks first, followed by the flight booking portal. The wrong-country and outdated chunks can no longer appear.', duration: 11500 },
    {
      caption: 'Order matters. Filtering **after** the search takes the top 3 first, then drops mismatches: only 1 result survives. Filtering **during** the search picks the top 3 among matching chunks: 3 valid results.',
      checkpoint: {
        prompt: 'You take the top-3 by similarity (c1 US 2025, c2 IN 2025, c3 IN 2022) and THEN drop chunks that are not IN and 2025. How many results are left?',
        options: ['3', '1', '0'],
        answer: 1,
        explanation: 'Only c2 matches. Post-filtering throws away results after the top-k was chosen, so the list comes back short, or empty with a stricter filter.',
      },
      duration: 14500,
    },
    { caption: 'In plain Python the filter is one list comprehension, then similarity search runs over what is left. A vector database does both in a single call, usually as a `where`-style condition passed with the query.', duration: 12000 },
    { caption: 'Common filters: the user or team (only documents they may read), a date range, one product\'s documents, a language. Store the fields when you index; you cannot filter on a field you never saved.', duration: 12500 },
    { caption: 'Interview answer: each chunk is stored with metadata such as country, date, source or owner, and the query passes a filter so similarity search runs only over matching chunks. Filter during the search, not after, or top-k can come back short or empty.', duration: 13500 },
  ],
  Scene,
});
