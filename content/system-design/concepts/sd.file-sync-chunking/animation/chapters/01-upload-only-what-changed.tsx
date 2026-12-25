'use client';
import { Box, Cells, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   unchanged chunks muted · chunks with a new hash accent · a wasteful re-upload danger
 *   chunks travelling to the server warning · the server's chunk store info
 * Hashes are the first 4 hex digits of the real SHA-256 of each chunk's text.
 * Chunk sizes (9 characters) and the "cut after '. '" rule are illustrative.
 */

type Ch = [string, string];
const V1_FIXED: Ch[] = [['the cat s', '45c0'], ['at. a dog', '927e'], [' ran. bir', '313a'], ['ds sing.', '98ec']];
const COW_FIXED: Ch[] = [['the cat s', '45c0'], ['at. a cow', 'cdb3'], [' ran. bir', '313a'], ['ds sing.', '98ec']];
const BIG_FIXED: Ch[] = [['the cat s', '45c0'], ['at. a big', '189d'], [' dog ran.', 'b638'], [' birds si', 'd620'], ['ng.', 'ea08']];
const V1_CDC: Ch[] = [['the cat sat. ', 'b4e3'], ['a dog ran. ', 'b873'], ['birds sing.', 'a89a']];
const BIG_CDC: Ch[] = [['the cat sat. ', 'b4e3'], ['a big dog ran. ', 'e5ce'], ['birds sing.', 'a89a']];

const ROW_A = 250;
const ROW_B = 440;
const STORE_Y = 640;

function Row({ chunks, y, w, known, newTone, show, delay = 0 }: { chunks: Ch[]; y: number; w: number; known: string[]; newTone: Tone; show: boolean; delay?: number }) {
  const gap = 14;
  const x0 = 500 - (chunks.length * (w + gap) - gap) / 2 + w / 2;
  return (
    <>
      {chunks.map(([text, h], i) => {
        const isNew = !known.includes(h);
        return <Box key={`${y}-${i}-${h}`} x={x0 + i * (w + gap)} y={y} w={w} h={84} label={`"${text}"`} sub={h} mono labelSize="xs" tone={isNew ? newTone : 'muted'} fill={isNew ? 'soft' : 'surface'} show={show} delay={delay + i * 0.12} />;
      })}
    </>
  );
}
const xOf = (n: number, w: number, i: number) => 500 - (n * (w + 14) - 14) / 2 + w / 2 + i * (w + 14);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const cdc = s === 4;
  const rowA = cdc ? V1_CDC : V1_FIXED;
  const rowB = c.pick<Ch[]>({ 2: COW_FIXED, 3: BIG_FIXED, 4: BIG_CDC });
  const w = cdc ? 250 : 165;
  const known = rowA.map((x) => x[1]);
  const newOnes = rowB.filter((x) => !known.includes(x[1]));
  const store = c.pick<string[]>({ 1: ['45c0', '927e', '313a', '98ec'], 2: ['45c0', '927e', '313a', '98ec', 'cdb3'], 3: ['45c0', '927e', '313a', '98ec', '189d', 'b638', 'd620', 'ea08'], 4: ['b4e3', 'b873', 'a89a', 'e5ce'], 5: ['b4e3', 'b873', 'a89a', 'e5ce'] });
  const rows = s >= 1 && s <= 4;

  return (
    <>
      <SceneTitle sub="name chunks by their content, send only new names">Upload only what changed</SceneTitle>

      <Box x={500} y={330} w={760} h={90} label={'"the cat sat. a dog ran. birds sing."'} mono labelSize="sm" tone="ink" show={s === 0} />
      <Label x={500} y={450} size="sm" tone="danger" wrap={760} show={s === 0} delay={0.6}>
        Picture it as a 1 GB file. Edit one word: upload the whole gigabyte again?
      </Label>

      <Label x={60} y={ROW_A - 70} size="sm" anchor="start" tone="muted" show={rows}>
        {cdc ? 'version 1, cut after each ". "' : 'version 1, 9-character chunks'}
      </Label>
      <Row chunks={rowA} y={ROW_A} w={w} known={rowA.map((x) => x[1])} newTone="accent" show={rows} />
      <Label x={60} y={ROW_B - 70} size="sm" anchor="start" tone="muted" show={s >= 2 && rows}>
        {s === 2 ? 'version 2: "dog" → "cow"' : 'version 2: insert "big " before "dog"'}
      </Label>
      <Row chunks={rowB} y={ROW_B} w={w} known={known} newTone={s === 3 ? 'danger' : 'accent'} show={s >= 2 && rows} delay={0.3} />
      {s >= 2 && rows && rowB.map(([, h], i) => (!known.includes(h) ? <Travel key={`up${s}-${i}`} path={[[xOf(rowB.length, w, i), ROW_B + 44], [xOf(rowB.length, w, i), STORE_Y - 40]]} label={h} size="xs" tone="warning" absorb delay={1.2 + i * 0.2} duration={0.9} /> : null))}
      <Label x={940} y={ROW_B + 80} size="sm" anchor="end" tone={s === 3 ? 'danger' : 'accent'} show={s >= 2 && rows} delay={1}>
        {`${newOnes.length} of ${rowB.length} chunks upload`}
      </Label>

      <Cells x={60} y={STORE_Y} cell={86} gap={8} indices={false} mono values={store} keys={store} label="server chunk store, keyed by hash" highlight={Object.fromEntries(store.map((_, i) => [i, 'info' as Tone]))} show={s >= 1 && s <= 5} delay={s >= 2 && s <= 4 ? 1.8 : 0} stagger={0.1} />

      {/* step 5: deduplication across users */}
      <NetNode kind="user" x={180} y={360} size={100} label="a colleague" sub="same file" show={s === 5} />
      <Box x={560} y={360} w={460} h={110} label="manifest: b4e3 e5ce a89a" sub="server already has all three" mono labelSize="sm" tone="info" fill="soft" show={s === 5} delay={0.5} />
      <Label x={560} y={480} size="md" tone="success" show={s === 5} delay={1.3}>
        0 chunks sent
      </Label>

      <Label x={500} y={390} size="md" wrap={840} show={s === 6} delay={0.2}>
        Name chunks by their hash, upload only hashes the server lacks, store each unique chunk once, and cut by content so an insert changes only its own chunk.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Upload only what changed',
  steps: [
    { caption: 'A sync app keeps a file the same on your laptop, phone and server. Picture this sentence as a 1 GB file. Change one word, and re-uploading all of it would be slow and wasteful. Can we send only the part that changed?', duration: 11500 },
    { caption: 'Split the file into **chunks** (9 characters here; megabytes in practice) and compute each chunk\'s **hash**, a short fingerprint of its bytes. The file becomes a **manifest**: the list of its hashes. The first upload stores every chunk, keyed by hash.', duration: 13000 },
    { caption: 'Edit "dog" to "cow". Only the second chunk\'s bytes changed, so only its hash is new. The client sends the manifest, the server says "I lack `cdb3`", and one chunk travels.', duration: 11500 },
    {
      caption: 'Now insert "big " before "dog". Every later character shifts right, so every later 9-character boundary moves. Four of the five chunks have new hashes, and nearly the whole file uploads again.',
      duration: 12500,
      checkpoint: {
        prompt: 'With fixed 9-character chunks, we insert 4 characters near the start. Which chunks get new hashes?',
        options: ['Only the chunk containing the insert', 'The chunk with the insert and every chunk after it'],
        answer: 1,
        explanation: 'The insert shifts all later bytes, so every later boundary falls in a different place and each later chunk holds different bytes.',
      },
    },
    { caption: '**Content-defined chunking**: cut wherever the content matches a pattern instead of every N bytes. Real systems use a rolling hash of the last few bytes; here we cut after each ". ". Boundaries move with the text, so only the edited chunk is new.', duration: 14000 },
    { caption: '**Deduplication**: chunks are stored once per hash. A colleague uploading the same file sends its manifest; the server already has every hash, so nothing is sent at all. Identical chunks across files and users are stored once.', duration: 12500 },
    { caption: 'The interview answer: split files into chunks named by their content hash, upload only the hashes the server lacks, store each unique chunk once, and use content-defined chunking so an insertion changes only the chunk around it.', duration: 11500 },
  ],
  Scene,
});
