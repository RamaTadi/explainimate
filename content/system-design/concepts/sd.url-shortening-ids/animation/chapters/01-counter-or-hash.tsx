'use client';
import { Arrow, Box, Cells, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   long URLs ink · codes accent · numbers in flight warning
 *   collisions danger · a free code / the fix success · the hash function info
 * Base62 digits and MD5 prefixes are real (computed with Python). Hash codes are
 * kept to 3 characters only so the clash is easy to see.
 */

const DIV = [
  ['200000', '3225', '50', 'O'],
  ['3225', '52', '1', '1'],
  ['52', '0', '52', 'Q'],
];
const URL_Y = [240, 350];
const URLS = ['example.com/article/15', 'example.com/article/70'];
const HASH = ['4b28b48…', '4b2b9c1…'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const hashing = s === 4 || s === 5;

  return (
    <>
      <SceneTitle sub="short, and never shared by two URLs">Making short codes</SceneTitle>

      {/* step 0: what a code is */}
      <Box x={330} y={240} w={520} h={60} label="https://example.com/article/15" mono labelSize="sm" tone="ink" fill="surface" show={s === 0} />
      <Arrow from={[595, 240]} to={[685, 240]} tone="muted" show={s === 0} delay={0.4} />
      <Box x={810} y={240} w={230} h={60} label="sho.rt/Q1O" mono labelSize="md" tone="accent" fill="soft" glow show={s === 0} delay={0.7} from="scale" />
      <Table x={170} y={380} label="links table" columns={['code', 'long URL']} colW={[160, 500]} rowH={52} rows={[['Q1O', 'https://example.com/article/15']]} highlightCols={{ 0: 'accent' }} show={s === 0} delay={1.2} />

      {/* step 1: base62 */}
      {[
        ['0–9', '10 characters'],
        ['a–z', '26 characters'],
        ['A–Z', '26 characters'],
      ].map(([l, sub], i) => (
        <Box key={l} x={220 + i * 280} y={290} w={230} h={90} label={l} sub={sub} mono labelSize="lg" tone="accent" fill="soft" show={s === 1} delay={0.2 + i * 0.3} />
      ))}
      <Label x={500} y={420} size="md" show={s === 1} delay={1.3}>
        = 62 symbols per character
      </Label>
      <Label x={500} y={500} size="sm" tone="muted" show={s === 1} delay={1.8}>
        7 characters: 62 × 62 × … seven times ≈ 3.5 trillion codes
      </Label>

      {/* steps 2-3: a counter in base62 */}
      <NetNode kind="function" x={130} y={300} size={90} tone="info" label="ID generator" sub="never repeats" show={s === 2 || s === 3} />
      {s === 2 && <Travel key="n" path={[[180, 300], [245, 300], [245, 278], [262, 278]]} label="200000" size="xs" tone="warning" absorb delay={0.2} duration={0.9} />}
      <Table x={270} y={200} columns={['n', 'n ÷ 62', 'remainder', 'character']} colW={[160, 160, 200, 180]} rowH={52} rows={DIV} highlightCols={s === 3 ? { 3: 'accent' } : {}} show={s === 2 || s === 3} delay={s === 2 ? 1 : 0} stagger={0.5} />
      <Label x={620} y={445} size="xs" tone="faint" show={s === 2} delay={2.8}>
        divide by 62 until 0; each remainder picks a character
      </Label>
      <Label x={330} y={530} anchor="start" size="sm" tone="muted" show={s === 3}>
        read bottom-up:
      </Label>
      <Cells x={580} y={530} values={['Q', '1', 'O']} keys={['q', '1', 'o']} indices={false} highlight={{ 0: 'accent', 1: 'accent', 2: 'accent' }} show={s === 3} delay={0.4} />
      <Label x={330} y={625} anchor="start" size="sm" tone="success" show={s === 3} delay={1.2}>
        next number 200001 → Q1P: never a clash
      </Label>
      <Label x={330} y={680} anchor="start" size="sm" tone="danger" show={s === 3} delay={1.8}>
        but guessable: Q1P comes right after Q1O
      </Label>

      {/* steps 4-5: hash the URL */}
      {URLS.map((u, i) => (
        <g key={u}>
          <Box x={230} y={URL_Y[i]!} w={360} h={56} label={u} mono labelSize="sm" tone="ink" fill="surface" show={hashing} delay={i * 0.3} />
          <Arrow from={[415, URL_Y[i]!]} to={[505, URL_Y[i]!]} tone="info" label="MD5" labelSize="xs" show={hashing} delay={0.4 + i * 0.3} />
          <Box x={600} y={URL_Y[i]!} w={170} h={56} label={HASH[i]} mono labelSize="sm" tone="info" fill="surface" show={hashing} delay={0.7 + i * 0.3} />
          <Arrow from={[690, URL_Y[i]!]} to={[770, URL_Y[i]!]} tone="muted" label="keep 3" labelSize="xs" show={hashing} delay={1 + i * 0.3} />
          <Box x={850} y={URL_Y[i]!} w={130} h={56} label="4b2" mono labelSize="md" tone={s === 4 ? 'danger' : i === 0 ? 'accent' : 'danger'} fill="soft" glow={s === 4} glowTone="danger" show={hashing} delay={1.3 + i * 0.3} from="scale" />
        </g>
      ))}
      <Label x={500} y={450} size="sm" tone="danger" show={s === 4} delay={2.2}>
        two different URLs, one code: a collision
      </Label>
      <Label x={500} y={500} size="xs" tone="faint" show={s === 4} delay={2.4}>
        kept to 3 characters so the clash is easy to see; longer prefixes still clash at scale
      </Label>

      <Table x={60} y={475} label="look up 4b2 before saving" columns={['code', 'long URL']} colW={[130, 420]} rowH={48} rows={[['4b2', 'example.com/article/15']]} highlightRows={{ 0: 'danger' }} show={s === 5} delay={0.4} />
      <Label x={800} y={525} size="sm" tone="danger" show={s === 5} delay={1}>
        taken by another URL
      </Label>
      <Box x={225} y={660} w={390} h={56} label="example.com/article/70|1" mono labelSize="sm" tone="ink" fill="surface" tag="add a salt, hash again" show={s === 5} delay={1.5} />
      <Arrow from={[425, 660]} to={[505, 660]} tone="info" label="MD5" labelSize="xs" show={s === 5} delay={1.8} />
      <Box x={600} y={660} w={170} h={56} label="c808839…" mono labelSize="sm" tone="info" fill="surface" show={s === 5} delay={2.1} />
      <Arrow from={[690, 660]} to={[770, 660]} tone="muted" show={s === 5} delay={2.3} />
      <Box x={850} y={660} w={130} h={56} label="c80" mono labelSize="md" tone="success" fill="soft" glow glowTone="success" tag="free: save" show={s === 5} delay={2.6} from="scale" />

      <Table
        x={60}
        y={180}
        columns={['code from', 'can collide?', 'note']}
        colW={[260, 290, 330]}
        rowH={62}
        rows={[
          ['counter → base62', 'never', 'guessable unless scrambled'],
          ['hash of the URL', 'yes: check, retry', 'same URL, same code'],
          ['random characters', 'yes: check, retry', 'not guessable'],
        ]}
        highlightRows={{ 0: 'success' }}
        show={s === 6}
      />
      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        Take a unique number and encode it in base62: short, trillions of codes, never a collision. Truncated hashes or random codes can collide, so every write must check and retry.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Counter or hash',
  steps: [
    { caption: 'A shortener maps a short **code** to a long URL. The code is the key of the links table, so it must be short and must never belong to two URLs.', duration: 9500 },
    { caption: 'To keep codes short, use **base62**: digits, lowercase and uppercase letters, 62 symbols per character. Seven characters already give about 3.5 trillion codes.', duration: 10000 },
    { caption: '**Approach 1: a counter.** An ID generator hands out a number that is never reused, here 200000. Divide by 62 again and again; each remainder picks one character.', duration: 11000 },
    { caption: 'Read the characters bottom-up: 200000 becomes `Q1O`. The next number gives `Q1P`. Numbers never repeat, so codes **never collide**. The catch: they are guessable.', duration: 11000 },
    { caption: '**Approach 2: hash the long URL**, turning it into a fixed jumble of characters, and keep only the start. Same URL, same code. But `/article/15` and `/article/70` both start `4b2`: a **collision**.', duration: 12500 },
    {
      caption: 'So every hashed write first looks the code up. `4b2` belongs to a different URL, so add a salt, extra text such as `|1`, hash again, and get `c80`, which is free.',
      duration: 12000,
      checkpoint: {
        prompt: 'The hash of /article/70 gives code 4b2, which already points at /article/15. What must the service do?',
        options: ['Overwrite the old link', 'Check first; if taken, change the input (add a salt) and hash again', 'Nothing: hashes never collide'],
        answer: 1,
        explanation: 'Truncated hashes can collide, so a write must check the table and retry with a changed input. Overwriting would break someone else\'s link.',
      },
    },
    { caption: 'Side by side: a counter in base62 never collides but is guessable unless scrambled; hashed or random codes can collide, so they need a check and retry on every write.', duration: 11000 },
    { caption: 'The interview answer: encode a unique number in base62 for short codes that never collide. Truncated hashes or random codes work too, but every write must check for a collision and retry.', duration: 11000 },
  ],
  Scene,
});
