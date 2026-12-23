'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Swimlane, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   stored keys ink · keys matching the prefix accent · keys grouped into a
 *   common prefix ("folder") info · keys returned as files success
 *   the costly rename warning · keys outside the prefix faint
 */

const LX = 260;
const ROW0 = 225;
const ROW = 64;

type K = { id: string; key: string; moved?: string };
const KEYS: K[] = [
  { id: 'beach', key: 'photos/2025/beach.jpg' },
  { id: 'cat', key: 'photos/2026/cat.jpg', moved: 'archive/2026/cat.jpg' },
  { id: 'dog', key: 'photos/2026/dog.jpg', moved: 'archive/2026/dog.jpg' },
  { id: 'readme', key: 'photos/readme.txt' },
  { id: 'q1', key: 'reports/q1.pdf' },
];

const CODE = `resp = s3.list_objects_v2(Bucket="my-pics",
          Prefix="photos/", Delimiter="/")`;

const FOLDER_ROWS = [
  { label: '2025/', kind: 'folder', from: [0] },
  { label: '2026/', kind: 'folder', from: [1, 2] },
  { label: 'readme.txt', kind: 'file', from: [3] },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const list = s <= 4;
  const renamed = s === 4;

  // current keys, sorted the way S3 stores them
  const cur = KEYS.map((k) => ({ ...k, name: renamed && k.moved ? k.moved : k.key })).sort((a, b) => (a.name < b.name ? -1 : 1));

  const toneFor = (k: K): Tone => {
    if (s === 1) return k.key.startsWith('photos/') ? 'accent' : 'faint';
    if (s === 2 || s === 3) {
      if (!k.key.startsWith('photos/')) return 'faint';
      return k.id === 'readme' ? 'success' : 'info';
    }
    if (renamed && k.moved) return 'warning';
    return 'ink';
  };

  return (
    <>
      <SceneTitle sub={c.pick({ 0: 'what S3 really stores', 2: 'the console asks for one level', 4: 'there is no rename', 5: 'why prefixes still matter' })}>Keys, prefixes and "folders"</SceneTitle>

      <Label x={LX} y={170} size="sm" weight={650} tone="muted" show={list}>
        the bucket: one flat, sorted list
      </Label>
      {cur.map((k, i) => {
        const t = toneFor(k);
        return (
          <Box
            key={k.id}
            x={LX}
            y={ROW0 + i * ROW}
            w={400}
            h={50}
            label={k.name}
            labelSize="sm"
            mono
            tone={t}
            fill={t === 'ink' || t === 'faint' ? 'surface' : 'soft'}
            show={list}
            delay={renamed ? 0.6 : 0.1 * i}
            glow={renamed && !!k.moved}
            glowTone="warning"
          />
        );
      })}
      <Label x={LX} y={ROW0 + 5 * ROW} size="sm" tone="accent" show={s === 1} delay={0.6}>
        prefix "photos/" = keys that start with it
      </Label>

      <CodeBlock x={40} y={595} w={920} code={CODE} highlight={[2]} show={s === 2 || s === 3} />

      {/* the console view */}
      <Swimlane x={540} y={150} w={420} h={330} title="console: photos/" sub="drawn from the LIST reply" tone="info" show={s === 2 || s === 3} active={s === 3} />
      {FOLDER_ROWS.map((r, i) => {
        const y = 270 + i * 66;
        const tone: Tone = r.kind === 'folder' ? 'info' : 'success';
        return (
          <g key={r.label}>
            <Box x={750} y={y} w={300} h={50} label={r.kind === 'folder' ? `[folder] ${r.label}` : r.label} labelSize="sm" mono tone={tone} fill="soft" show={s === 2 || s === 3} delay={s === 2 ? 1 + i * 0.4 : 0} from="left" />
            {r.from.map((f) => (
              <Arrow key={f} from={[LX + 205, ROW0 + f * ROW]} to={[598, y]} tone={tone} head="end" width="hair" show={s === 2} delay={0.6 + i * 0.4} />
            ))}
          </g>
        );
      })}
      <Label x={750} y={525} size="sm" tone="muted" wrap={400} show={s === 3}>
        2025/ and 2026/ are common prefixes, not objects
      </Label>

      <Label x={500} y={600} size="sm" tone="warning" wrap={860} show={renamed} delay={1.4}>
        Rename photos/2026/ to archive/2026/: S3 copies each object to its new key, then deletes the old one.
      </Label>

      <Table
        x={70}
        y={190}
        columns={['prefix used by', 'example']}
        colW={[360, 500]}
        rowH={74}
        rows={[
          ['lifecycle rules', 'archive objects under logs/'],
          ['permissions', 'allow my-pics/photos/* only'],
          ['request-rate scaling', 'S3 adds capacity per prefix'],
        ]}
        highlightCols={{ 0: 'accent' }}
        show={s === 5}
      />

      <Label x={500} y={400} size="md" weight={600} wrap={820} lineHeight={1.4} show={s >= 6}>
        A bucket is flat. Folders are prefixes grouped at each slash, so renaming one rewrites every object under it.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Folders are prefixes',
  steps: [
    { caption: 'This bucket holds five objects. S3 stores them as **one flat list** of keys, kept in sorted order. There is no folder object anywhere; the slashes are ordinary characters.', duration: 10000 },
    { caption: 'A **prefix** is any start of a key. The prefix `photos/` picks the four keys that begin with it, and leaves `reports/q1.pdf` out.', duration: 9000 },
    { caption: 'To show `photos/`, the console sends a LIST with `Prefix="photos/"` and a **delimiter** `/`, a separator character. Keys with another slash after the prefix are grouped by the text up to that slash.', duration: 12000 },
    { caption: 'S3 returns each group once as a **common prefix**, `photos/2025/` and `photos/2026/`, plus the one real object, `photos/readme.txt`. The console draws the groups as folders.', duration: 11000 },
    {
      caption: 'Rename "folder" `photos/2026/` to `archive/2026/`: S3 **copies** each object to its new key and **deletes** the old one. The sorted list reorders. With a million objects, that is a million copies.',
      duration: 12000,
      checkpoint: {
        prompt: 'How does S3 rename the "folder" `photos/2026/` to `archive/2026/`?',
        options: ['One quick rename of the folder', 'Copy every object under the prefix to a new key, then delete the originals', 'It moves a folder pointer'],
        answer: 1,
        explanation: 'There is no folder to rename. Each key is a full name, so every object under the prefix gets a new copy and the old one is deleted.',
      },
    },
    { caption: 'Prefixes still matter: lifecycle rules, permissions and S3\'s request-rate scaling all target "keys that start with" a prefix. Choose key names carefully up front.', duration: 10000 },
    { caption: 'The interview answer: S3 has no real folders. A bucket is a flat list of keys; folders are prefixes the console groups by listing with a `/` delimiter, so renaming one means copying and deleting every object under it.', duration: 10000 },
  ],
  Scene,
});
