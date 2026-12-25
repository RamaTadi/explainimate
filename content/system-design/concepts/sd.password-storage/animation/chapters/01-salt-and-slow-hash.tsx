'use client';
import { Arrow, Box, CodeBlock, Label, Meter, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   password (secret input) accent · salt info · hash function ink · stored hash muted
 *   attacker / leak danger · safe outcome success
 * Hash prefixes are real: SHA-256 and scrypt (n=2^14, r=8, p=1) of the shown inputs, cut to 8 hex digits.
 */

const FN_Y = 210;
const IN_X = 190;
const FN_X = 500;
const OUT_X = 815;

const FN_LABEL: Record<number, string> = { 1: 'SHA-256 (fast)', 2: 'SHA-256 (fast)', 3: 'scrypt (slow)', 4: 'scrypt (slow)' };
const IN_LABEL: Record<number, string> = { 1: 'sunshine', 2: 'a1b2c3d4 + sunshine', 3: 'a1b2c3d4 + sunshine', 4: 'a1b2c3d4 + sunshine' };
const OUT_LABEL: Record<number, string> = { 1: 'a941a4c4…', 2: '1dc056c3…', 3: 'ab03825b…', 4: 'ab03825b…' };

const USERS: Record<number, { cols: string[]; rows: string[][]; hl: Record<number, 'danger' | 'success'> }> = {
  0: { cols: ['user', 'password'], rows: [['alice', 'sunshine'], ['bob', 'sunshine'], ['carol', 'dragon42']], hl: { 0: 'danger', 1: 'danger', 2: 'danger' } },
  1: { cols: ['user', 'hash'], rows: [['alice', 'a941a4c4…'], ['bob', 'a941a4c4…'], ['carol', 'e5133159…']], hl: { 0: 'danger', 1: 'danger' } },
  2: { cols: ['user', 'salt', 'hash'], rows: [['alice', 'a1b2c3d4', '1dc056c3…'], ['bob', '9f8e7d6c', '0da77552…'], ['carol', '5e6f7a80', '574aed4b…']], hl: { 0: 'success', 1: 'success' } },
  3: { cols: ['user', 'salt', 'hash'], rows: [['alice', 'a1b2c3d4', 'ab03825b…'], ['bob', '9f8e7d6c', '7680c43f…'], ['carol', '5e6f7a80', 'e59f7eb5…']], hl: {} },
  4: { cols: ['user', 'salt', 'hash'], rows: [['alice', 'a1b2c3d4', 'ab03825b…'], ['bob', '9f8e7d6c', '7680c43f…'], ['carol', '5e6f7a80', 'e59f7eb5…']], hl: { 0: 'success' } },
};

const CODE = `import hashlib, hmac, os
COST = dict(n=2**14, r=8, p=1)      # slow on purpose
salt = os.urandom(16)               # random, per user
stored = hashlib.scrypt(pw, salt=salt, **COST)
# save (salt, stored); never the password

# login: same salt, same cost, then compare
attempt = hashlib.scrypt(typed, salt=salt, **COST)
ok = hmac.compare_digest(attempt, stored)`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const pipe = s >= 1 && s <= 4;
  const u = USERS[s];
  const salted = s >= 2;

  return (
    <>
      <SceneTitle sub="what the database keeps instead of the password">Password hashing and salting</SceneTitle>

      {/* the pipeline: input -> hash function -> stored hash */}
      <Box x={IN_X} y={FN_Y} w={300} h={64} label={s === 4 ? 'salt + sunshine' : IN_LABEL[s] ?? ''} mono labelSize="sm" tone={salted ? 'info' : 'accent'} fill="soft" tag={s === 4 ? 'input (typed now)' : 'input'} show={pipe} />
      <Box x={FN_X} y={FN_Y} w={230} h={64} label={FN_LABEL[s] ?? ''} labelSize="sm" tone="ink" fill="surface" glow={s === 3} glowTone="warning" show={pipe} />
      <Box x={OUT_X} y={FN_Y} w={220} h={64} label={OUT_LABEL[s] ?? ''} mono labelSize="sm" tone="muted" fill="surface" tag="output" show={pipe} delay={1.6} />
      <Arrow from={[IN_X + 150, FN_Y]} to={[FN_X - 115, FN_Y]} tone="faint" show={pipe} />
      <Arrow from={[FN_X + 115, FN_Y]} to={[OUT_X - 110, FN_Y]} tone="faint" show={pipe} />
      {pipe && <Travel key={`in${s}`} path={[[IN_X, FN_Y + 52], [FN_X, FN_Y + 52]]} label="in" size="xs" tone={salted ? 'info' : 'accent'} absorb delay={0.3} duration={1} />}

      {/* the users table */}
      {u && (
        <Table
          key={u.cols.length}
          x={60}
          y={s === 0 ? 200 : 320}
          columns={u.cols}
          colW={u.cols.length === 2 ? [160, 260] : [140, 180, 200]}
          rowH={52}
          rows={u.rows}
          highlightRows={u.hl}
          show
          delay={s === 0 ? 0 : 1.8}
        />
      )}
      <Label x={290} y={440} size="sm" tone="danger" weight={650} show={s === 0} delay={0.8}>
        a leak shows every password
      </Label>

      {/* the attacker's precomputed lookup table */}
      <Table x={600} y={320} columns={['guess', 'its hash']} colW={[160, 180]} rowH={52} rows={[['123456', '8d969eef…'], ['password', '5e884898…'], ['sunshine', 'a941a4c4…']]} highlightRows={s === 1 ? { 2: 'danger' } : {}} label="attacker's lookup table" show={s === 1 || s === 2} delay={s === 1 ? 2.4 : 0} />
      <Label x={770} y={560} size="sm" tone={s === 1 ? 'danger' : 'success'} weight={650} wrap={340} show={s === 1 || s === 2} delay={s === 1 ? 3.2 : 2.6}>
        {s === 1 ? 'match: alice and bob cracked at once' : 'no match: salted hashes are not in the table'}
      </Label>

      {/* slow on purpose: guesses an attacker finishes in the same time */}
      <Meter x={640} y={360} w={300} value={1} tone="danger" label="fast hash" valueLabel="huge" duration={0.8} delay={1.8} show={s === 3} />
      <Meter x={640} y={460} w={300} value={0.04} tone="success" label="slow hash" valueLabel="few" duration={2.5} delay={1.8} show={s === 3} />
      <Label x={790} y={540} size="xs" tone="faint" show={s === 3} delay={1.8}>
        guesses tried in the same time (illustrative)
      </Label>

      {/* login: recompute and compare */}
      <Label x={OUT_X} y={FN_Y + 70} size="sm" tone="success" weight={650} show={s === 4} delay={2.2}>
        = stored hash → log in
      </Label>
      {s === 4 && <Travel key="salt" path={[[300, 375], [300, 300], [IN_X - 60, FN_Y + 32]]} label="alice's salt" size="xs" tone="info" absorb delay={0.2} duration={0.9} />}

      {/* the code */}
      <CodeBlock x={50} y={160} w={900} code={CODE} highlight={[2, 3, 4]} highlightTone="info" show={s === 5} />
      <Label x={500} y={615} size="sm" tone="muted" wrap={860} show={s === 5} delay={0.6}>
        The password is never stored and never recovered: login only recomputes and compares.
      </Label>

      {/* the verdict */}
      <Table
        x={70}
        y={180}
        columns={['stored as', 'after a leak']}
        colW={[300, 560]}
        rowH={64}
        rows={[
          ['plain text', 'every password readable'],
          ['encrypted', 'all readable once the key leaks'],
          ['plain hash', 'common ones looked up instantly'],
          ['salt + slow hash', 'each user guessed alone, slowly'],
        ]}
        highlightRows={{ 0: 'danger', 1: 'danger', 2: 'danger', 3: 'success' }}
        show={s === 6}
      />
    </>
  );
}

export default defineChapter({
  title: 'Salt and a slow hash',
  steps: [
    {
      caption: 'The worst design: a users table that stores passwords as plain text. One leaked database, and every password is readable. People reuse passwords, so the damage spreads to their other accounts.',
      duration: 10000,
    },
    {
      caption: 'Better: store a **hash**, a one-way fingerprint of the password. But the same input always gives the same hash. An attacker who hashed millions of common passwords in advance simply looks the stolen hashes up.',
      duration: 13000,
    },
    {
      caption: 'Add a **salt**: a random value made for each user, stored in plain next to the hash. The server hashes salt + password. Alice and Bob both chose "sunshine", yet their stored hashes differ, and the lookup table finds nothing.',
      duration: 14000,
      checkpoint: {
        prompt: 'Alice and Bob both choose the password "sunshine". Each gets a different random salt. Are their stored hashes equal?',
        options: ['Yes, same password means same hash', 'No, the salts differ so the hashes differ', 'Only if the hash is slow'],
        answer: 1,
        explanation: 'The hash is computed over salt + password. Different salts make different inputs, so the outputs differ, and a table precomputed without those salts cannot match.',
      },
    },
    {
      caption: 'Salt forces the attacker to guess each user separately, but guessing is still cheap with a fast hash. Password hash functions such as **bcrypt, scrypt and Argon2** are slow on purpose, with a cost setting, so each guess is expensive.',
      duration: 13000,
    },
    {
      caption: 'Login: the server reads alice\'s salt, hashes what she typed with the same salt and settings, and compares with the stored hash. They match, so she is in. The password itself is never decrypted, because it was never stored.',
      duration: 12500,
    },
    {
      caption: 'In Python: a fresh random salt per user, a slow hash such as `hashlib.scrypt`, and a constant-time compare with `hmac.compare_digest` at login.',
      duration: 9500,
    },
    {
      caption: 'The interview answer: store only a salted, slow hash. The salt makes equal passwords hash differently and kills lookup tables; the slow function makes every guess costly. At login, rehash with the stored salt and compare.',
      duration: 11500,
    },
  ],
  Scene,
});
