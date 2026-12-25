'use client';
import { Box, Brace, Cells, CodeBlock, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   owner (alice) accent · group (dev) info · others muted
 *   a bit that is on success · a refused request danger · root warning
 * The file, users and group are illustrative.
 */

const X0 = 150;
const CELL = 72;
const GAP = 6;
const ROW_Y = 345;
const BEFORE = ['r', 'w', '-', 'r', '-', '-', 'r', '-', '-'];
const AFTER = ['r', 'w', 'x', 'r', '-', 'x', 'r', '-', 'x'];
const WEIGHTS = ['4', '2', '1', '4', '2', '1', '4', '2', '1'];
const CLASS: { name: string; tone: Tone }[] = [
  { name: 'owner: alice', tone: 'accent' },
  { name: 'group: dev', tone: 'info' },
  { name: 'others', tone: 'muted' },
];
const cx = (i: number) => cellX(X0, i, CELL, GAP);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const bits = s <= 7;
  // how many triplets have been switched to their 755 value
  const done = s >= 6 ? 3 : s >= 5 ? 2 : s >= 4 ? 1 : 0;
  const values = AFTER.map((v, i) => (i < done * 3 ? v : BEFORE[i]!));
  const active = c.pick<number>({ 0: -1, 4: 0, 5: 1, 6: 2, 7: 1, 8: -1 });

  const highlight: Record<number, Tone> = {};
  values.forEach((v, i) => {
    const set = Math.floor(i / 3);
    if (s >= 1 && v !== '-') highlight[i] = s >= 4 && set === active ? 'success' : CLASS[set]!.tone;
  });
  const dim = active >= 0 && s !== 7 ? values.map((_, i) => i).filter((i) => Math.floor(i / 3) !== active) : [];
  const digits = ['7', '5', '5'].map((d, k) => (k < done ? d : ''));
  const sums = ['4 + 2 + 1 = 7', '4 + 0 + 1 = 5', '4 + 0 + 1 = 5'];

  return (
    <>
      <SceneTitle sub="read, write, execute for three kinds of user">chmod 755</SceneTitle>

      <CodeBlock key={s >= 6 ? 'after' : 'before'} x={150} y={140} w={700} lineH={36} lang="bash" lineNumbers={false} code={s >= 6 ? '$ chmod 755 deploy.sh\n$ ls -l deploy.sh\n-rwxr-xr-x  alice  dev  deploy.sh' : '$ ls -l deploy.sh\n-rw-r--r--  alice  dev  deploy.sh'} show={bits} />

      <Cells x={X0} y={ROW_Y} cell={CELL} gap={GAP} values={values} indices={false} mono highlight={highlight} dim={dim} show={bits} />
      {CLASS.map((k, i) => (
        <Brace key={k.name} x1={cx(i * 3) - CELL / 2} x2={cx(i * 3 + 2) + CELL / 2} y={ROW_Y + 48} label={k.name} tone={k.tone} show={bits && s >= 1} delay={0.3 * i} />
      ))}

      {/* what r, w, x mean */}
      <Label x={500} y={520} size="sm" tone="ink" wrap={840} show={s === 2} delay={0.3}>
        r = read the contents · w = change them · x = run it as a program
      </Label>
      <Label x={500} y={570} size="xs" tone="faint" wrap={840} show={s === 2} delay={0.9}>
        for a folder: r = list names, w = add or remove files, x = enter it
      </Label>

      {/* weights */}
      <Cells x={X0} y={540} cell={CELL} gap={GAP} values={WEIGHTS} indices={false} mono dim={dim} show={bits && s >= 3 && s !== 7} />
      {[0, 1, 2].map((k) => (
        <Label key={`sum${k}`} x={cx(k * 3 + 1)} y={615} size="sm" tone={CLASS[k]!.tone} mono show={bits && s >= 4 + k && s <= 6} delay={s === 4 + k ? 0.9 : 0}>
          {sums[k]!}
        </Label>
      ))}
      {[0, 1, 2].map((k) => (
        <Box key={`d${k}`} x={cx(k * 3 + 1)} y={682} w={90} h={56} label={digits[k] || ' '} labelSize="lg" mono tone={CLASS[k]!.tone} fill="soft" show={bits && k < done && s <= 6} delay={s === 4 + k ? 1.4 : 0} glow={s === 4 + k} glowTone="success" />
      ))}

      {/* step 7: who is checked */}
      <Box x={150} y={640} w={220} h={80} label="bob" sub="in group dev" labelSize="sm" tone="info" fill="soft" show={s === 7} />
      {s === 7 && <Travel key="bob" path={[[260, 600], [cx(4), 470]]} label="write?" size="xs" tone="danger" until={0.9} duration={1.3} delay={0.4} />}
      <Label x={720} y={600} size="sm" tone="danger" wrap={420} show={s === 7} delay={1.8}>
        not the owner, in the group: use r-x. No w: Permission denied
      </Label>
      <Box x={720} y={690} w={420} h={60} label="root (via sudo) skips the check" labelSize="sm" tone="warning" fill="soft" show={s === 7} delay={2.8} />

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        Owner, group, others each get r, w, x. Add r = 4, w = 2, x = 1 per set: 755 is rwxr-xr-x. root skips the checks; sudo runs one command as root.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Nine bits, three digits',
  steps: [
    { caption: '`ls -l` shows a file\'s permissions as a string like `rw-r--r--`, plus its **owner** (the user alice) and its **group** (`dev`, a named set of users).', duration: 9500 },
    { caption: 'The string is three sets of three. The first set applies to the **owner**, the second to members of the **group**, the third to **others**: everyone else.', duration: 10000 },
    { caption: 'Inside each set the order is always the same: **r** read, **w** write, **x** execute. A letter means the permission is on; a dash means off.', duration: 10000 },
    { caption: 'The number form gives each position a value: **r = 4, w = 2, x = 1**. Add the values that are on, and each set becomes one digit from 0 to 7.', duration: 10500 },
    { caption: '`chmod 755` sets the owner digit to **7**: 4 + 2 + 1, all three on. Alice may read, edit and run the script.', duration: 10000 },
    {
      caption: 'The group digit is **5**: 4 + 0 + 1, so `r-x`. Members of `dev` may read and run the script, but not edit it.',
      duration: 10500,
      checkpoint: {
        prompt: 'The group digit in 755 is 5. Which bits does that turn on?',
        options: ['r and w (rw-)', 'r and x (r-x)', 'w and x (-wx)', 'only x (--x)'],
        answer: 1,
        explanation: '5 = 4 + 1, the values of r and x. Write (2) is not included, so the group gets r-x.',
      },
    },
    { caption: 'Others also get **5**, `r-x`. The full result is `rwxr-xr-x`: everyone may read and run the file, only the owner may change it.', duration: 10000 },
    { caption: 'On each access the kernel picks **one** set: owner bits if you own the file, else group bits if you are in its group, else others. Bob is in `dev`, group has no w: **Permission denied**. Only **root**, the superuser, skips the check; `sudo` runs one command as root.', duration: 15000 },
    { caption: 'The interview answer: each file has an owner, a group and rwx bits for owner, group and others. In digits r = 4, w = 2, x = 1, so 755 is rwxr-xr-x. root bypasses the checks; sudo runs one command as root.', duration: 11000 },
  ],
  Scene,
});
