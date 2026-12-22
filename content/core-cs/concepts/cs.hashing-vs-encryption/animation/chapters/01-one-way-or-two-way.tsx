'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   readable input ink · hash function and hash output info
 *   key and encryption warning · reversed / recovered success
 *   leaked or matching hashes danger · salt accent
 * Hashes are real SHA-256 values, shown shortened (first 8 … last 8 of 64 hex characters).
 */

const HASH: Record<string, string> = {
  hunter2: 'f52fbd32…26a3f6c7',
  hunter3: 'fb8c2e2b…21cfa57a',
  hi: '8f434346…dc327aa4',
  book: 'e4ee97ec…f0b3ee75',
};
const IN_X = 170;
const FN_X = 450;
const OUT_X = 770;
const ROW = 270;

const CODE = `import hashlib
hashlib.sha256(b"hunter2").hexdigest()
# 'f52fbd32b2b3b86f...cf526a3f6c7'  (64 chars)`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const hashing = s >= 1 && s <= 3;
  const input = s === 2 ? 'hunter3' : 'hunter2';

  return (
    <>
      <SceneTitle sub="can you get the original back?">Hashing vs encryption</SceneTitle>

      {/* step 0: the question */}
      <Box x={280} y={350} w={380} h={150} label="hashing" sub="one-way fingerprint" tone="info" fill="soft" show={s === 0} />
      <Box x={720} y={350} w={380} h={150} label="encryption" sub="two-way, with a key" tone="warning" fill="soft" show={s === 0} delay={0.4} />
      <Label x={500} y={510} size="sm" tone="muted" wrap={860} show={s === 0} delay={1.0}>
        both turn data into gibberish; only one can be undone
      </Label>

      {/* steps 1-3: the hash pipeline */}
      <Box key={`in${input}`} x={IN_X} y={ROW} w={220} h={70} label={`"${input}"`} mono labelSize="sm" tone={s === 2 ? 'accent' : 'ink'} show={hashing} />
      <Box x={FN_X} y={ROW} w={200} h={80} label="SHA-256" sub="hash function" labelSize="sm" tone="info" fill="soft" show={hashing} />
      <Arrow from={[IN_X + 112, ROW]} to={[FN_X - 104, ROW]} tone="muted" show={hashing} />
      <Arrow from={[FN_X + 102, ROW]} to={[OUT_X - 172, ROW]} tone="muted" show={hashing} />
      {hashing && <Travel key={`t${s}`} path={[[IN_X + 112, ROW - 50], [FN_X, ROW - 60], [OUT_X - 172, ROW - 50]]} label={input} tone="info" absorb duration={1.6} delay={0.3} />}
      <Box key={`out${input}`} x={OUT_X} y={ROW} w={340} h={70} label={HASH[input]} mono labelSize="sm" tone="info" glow={s === 2} show={hashing} delay={s <= 2 ? 1.8 : 0} />
      <Label x={OUT_X} y={ROW + 60} size="xs" tone="faint" show={hashing} delay={1.8}>
        64 hex characters, shortened
      </Label>
      {/* step 1: fixed length */}
      <Table
        x={110}
        y={420}
        columns={['input', 'SHA-256', 'length']}
        colW={[260, 340, 180]}
        rowH={50}
        rows={[
          ['"hi"', HASH.hi!, '64'],
          ['10,000 x "x"', HASH.book!, '64'],
        ]}
        show={s === 1}
        delay={2.2}
      />
      {/* step 2: avalanche */}
      <Label x={500} y={430} size="sm" tone="accent" wrap={860} show={s === 2} delay={2.2}>
        one letter changed, the whole hash changed
      </Label>
      {/* step 3: one-way, and how login checks */}
      <Arrow from={[OUT_X - 172, ROW + 100]} to={[IN_X + 60, ROW + 100]} tone="danger" dashed show={s === 3} delay={0.3} label="no way back: no key, no reverse" labelOffset={22} />
      <CodeBlock x={100} y={460} w={800} code={CODE} highlight={[2]} show={s === 3} delay={1.2} />

      {/* step 4: encryption round trip */}
      <Box x={150} y={250} w={220} h={66} label='"meet at 9"' mono labelSize="sm" show={s === 4} />
      <Box x={450} y={250} w={200} h={80} label="encrypt" sub="key K" labelSize="sm" tone="warning" fill="soft" show={s === 4} delay={0.3} />
      <Box x={770} y={250} w={260} h={66} label="q7Fz…P1w=" mono labelSize="sm" tone="warning" show={s === 4} delay={1.6} />
      <Label x={880} y={305} size="xs" tone="faint" anchor="end" show={s === 4} delay={1.6}>
        ciphertext (illustrative)
      </Label>
      <Arrow from={[262, 250]} to={[348, 250]} tone="muted" show={s === 4} delay={0.3} />
      <Arrow from={[552, 250]} to={[638, 250]} tone="muted" show={s === 4} delay={1.4} />
      <Arrow from={[770, 285]} to={[770, 450]} bend={0} tone="muted" head="none" show={s === 4} delay={2.2} />
      <Arrow from={[770, 450]} to={[552, 450]} tone="muted" show={s === 4} delay={2.2} />
      <Arrow from={[348, 450]} to={[262, 450]} tone="success" show={s === 4} delay={3.6} />
      {s === 4 && <Travel key="enc" path={[[262, 220], [450, 200], [640, 220]]} label="meet at 9" tone="warning" absorb duration={1.4} delay={0.4} />}
      <Box x={450} y={450} w={200} h={80} label="decrypt" sub="same key K" labelSize="sm" tone="success" fill="soft" show={s === 4} delay={2.4} />
      <Box x={150} y={450} w={220} h={66} label='"meet at 9"' mono labelSize="sm" tone="success" glow show={s === 4} delay={3.8} />
      {s === 4 && <Travel key="dec" path={[[770, 290], [770, 450], [552, 450]]} label="q7Fz…" tone="warning" absorb duration={1.3} delay={2.6} />}
      <Label x={500} y={600} size="sm" tone="success" wrap={860} show={s === 4} delay={4.0}>
        reversible by design: for data you must read again
      </Label>

      {/* steps 5-6: password table */}
      <Table
        x={60}
        y={210}
        label={s >= 6 ? 'users: salted hashes' : 'users: plain hashes'}
        columns={s >= 6 ? ['user', 'salt', 'sha256(salt + password)'] : ['user', 'sha256(password)']}
        colW={s >= 6 ? [140, 160, 580] : [140, 740]}
        rowH={56}
        rows={
          s >= 6
            ? [
                ['ada', 'k9#Q', 'bb0c12ea…0dda9dd8'],
                ['bob', 'Zp4!', '8b25a226…e947b5f1'],
              ]
            : [
                ['ada', HASH.hunter2!],
                ['bob', HASH.hunter2!],
              ]
        }
        rowKeys={s >= 6 ? ['ada-s', 'bob-s'] : ['ada', 'bob']}
        highlightRows={s >= 6 ? { 0: 'success', 1: 'success' } : { 0: 'danger', 1: 'danger' }}
        highlightCols={s >= 6 ? { 1: 'accent' } : {}}
        show={s >= 5}
      />
      <Label x={500} y={420} size="sm" tone="danger" wrap={860} show={s === 5} delay={0.8}>
        same password, same hash: crack one, you have both
      </Label>
      <Label x={500} y={420} size="sm" tone="accent" wrap={860} show={s === 6} delay={0.6}>
        both passwords are "hunter2" (salts illustrative; real ones are long and random)
      </Label>
      <Label x={500} y={490} size="sm" tone="muted" wrap={860} show={s >= 6} delay={1.2}>
        in practice: a slow password hash such as bcrypt or Argon2, which salts for you
      </Label>
      <Label x={500} y={600} size="sm" tone="accent" wrap={860} show={s === 7}>
        hash to verify · encrypt to read back · salt every password
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One way or two way',
  steps: [
    {
      caption: '**Hashing** and **encryption** both turn readable data into gibberish. The one question that separates them: can you get the original back?',
      duration: 8500,
    },
    {
      caption: 'A **hash function** such as SHA-256 turns any input into a **fixed-length** fingerprint. `"hunter2"` gives these 64 hex characters, and so does every other input: two letters or ten thousand, always 64.',
      duration: 12500,
    },
    {
      caption: 'Same input, same hash, every time. But change **one letter**, `hunter3`, and the hash looks completely unrelated. Nothing about the output hints at how close the inputs were.',
      duration: 11000,
    },
    {
      caption: 'Hashing is **one-way**: there is no key and no reverse function. To check a password, the server hashes what you typed and compares it with the stored hash. It never needs the password itself.',
      duration: 12000,
    },
    {
      caption: '**Encryption** is two-way. A **key** (a secret value) scrambles `"meet at 9"` into ciphertext, and the key turns it back into exactly `"meet at 9"`. Use it for data you must read again: messages, files, HTTPS traffic.',
      duration: 13500,
    },
    {
      caption: 'Ada and Bob both chose `hunter2`. With plain hashes their rows are **identical**, and attackers keep precomputed tables of hashes for common passwords, so both fall at once.',
      duration: 11500,
      checkpoint: {
        prompt: 'A stolen table stores plain SHA-256 hashes. Ada and Bob share a password. What does the thief see?',
        options: ['Two different hashes, so no link between them', 'The same hash twice, which can be looked up in a precomputed table'],
        answer: 1,
        explanation: 'Same input, same hash. Identical rows reveal shared passwords, and common passwords are already in lookup tables.',
      },
    },
    {
      caption: 'The fix is a **salt**: a random value made for each user and stored next to the hash. The server hashes salt plus password, so the same `hunter2` now gives two unrelated hashes and lookup tables stop working.',
      duration: 13500,
    },
    {
      caption: 'Interview answer: a hash is a one-way, fixed-length fingerprint with no key, used to **verify**; encryption is reversible with a key, used for data you must **read back**. Store passwords as salted, slow hashes.',
      duration: 12000,
    },
  ],
  Scene,
});
