'use client';
import { Arrow, Box, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   directory (names) ink · inode 42 info · data block success
 *   soft link and its own inode accent · broken / deleted danger
 * Inode numbers 42 and 77 are illustrative.
 */

const TX = 40;
const TY = 205;
const ROW = 56;
const COLW = [200, 110];
const rowY = (i: number) => TY + ROW * (i + 1) + ROW / 2;
const DIR_RIGHT = TX + COLW[0]! + COLW[1]!;

const INODE = { x: 560, y: 330, w: 260, h: 250 };
const DATA = { x: 885, y: 330 };
const SOFT = { x: 560, y: 620 };

const CMD: Record<number, string> = {
  0: '$ echo hi > a.txt',
  4: '$ ln a.txt hard.txt',
  5: '$ ln -s a.txt soft.txt',
  6: '$ rm a.txt',
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 7;
  const removed = s >= 6;
  const hasHard = s >= 4;
  const hasSoft = s >= 5;
  const links = c.pick<number>({ 0: 1, 4: 2, 6: 1 });

  const entries: { name: string; ino: string; key: string }[] = [];
  if (!removed) entries.push({ name: 'a.txt', ino: '42', key: 'a' });
  if (hasHard) entries.push({ name: 'hard.txt', ino: '42', key: 'h' });
  if (hasSoft) entries.push({ name: 'soft.txt', ino: '77', key: 's' });
  const idx = (k: string) => entries.findIndex((e) => e.key === k);
  const hl: Record<number, Tone> = {};
  if (s === 1 && idx('a') >= 0) hl[idx('a')] = 'info';
  if (s === 4) hl[idx('h')] = 'info';
  if (s === 5) {
    hl[idx('s')] = 'accent';
    hl[idx('a')] = 'accent';
  }
  if (s === 7) hl[idx('h')] = 'success';

  const fields = ['owner: ana', 'permissions: rw-r--r--', 'size: 3 bytes', `link count: ${links}`, 'data at: block 9'];

  return (
    <>
      <SceneTitle sub="a file is a name, an inode and data blocks">Files and inodes</SceneTitle>

      {/* the directory */}
      <Table x={TX} y={TY} columns={['name', 'inode']} rows={entries.map((e) => [e.name, e.ino])} rowKeys={entries.map((e) => e.key)} colW={COLW} rowH={ROW} highlightRows={hl} label="directory /home/ana" show={main} />

      {/* inode 42 */}
      <Box x={INODE.x} y={INODE.y} w={INODE.w} h={INODE.h} tag="inode 42" tone="info" fill="soft" glow={s === 2 || (s === 4) || s === 6} glowTone="info" show={main && s >= 2} />
      {fields.map((f, i) => (
        <Label key={f.split(':')[0]} x={INODE.x - INODE.w / 2 + 20} y={INODE.y - 92 + i * 46} size="sm" anchor="start" mono={false} tone={f.startsWith('link') && (s === 4 || s === 6) ? 'info' : 'ink'} weight={f.startsWith('link') ? 650 : 500} show={main && s >= 2} delay={0.2 + i * 0.12}>
          {f}
        </Label>
      ))}
      <Label x={INODE.x} y={INODE.y + INODE.h / 2 + 22} size="xs" tone="faint" show={main && s >= 2}>
        no name in here
      </Label>

      {/* the data block */}
      <Box x={DATA.x} y={DATA.y} w={130} h={90} tag="block 9" label="hi" mono tone="success" fill="soft" show={main && s >= 3} />

      {/* arrows: names → inode, inode → data */}
      {entries.map((e, i) =>
        e.ino === '42' ? <Arrow key={`n-${e.key}`} from={[DIR_RIGHT, rowY(i)]} to={[INODE.x - INODE.w / 2, INODE.y - 40 + i * 50]} tone="info" show={main && s >= 2} trim={[6, 6]} /> : null,
      )}
      <Arrow from={[INODE.x + INODE.w / 2, INODE.y + 92]} to={[DATA.x - 65, DATA.y]} tone="success" show={main && s >= 3} trim={[4, 6]} draw />

      {/* the soft link's own inode */}
      <Box x={SOFT.x} y={SOFT.y} w={260} h={80} tag="inode 77 (soft link)" label={'content: "a.txt"'} mono labelSize="sm" tone={removed ? 'danger' : 'accent'} fill="soft" show={main && hasSoft} />
      {hasSoft && <Arrow key="n-s" from={[DIR_RIGHT, rowY(idx('s'))]} to={[SOFT.x - 130, SOFT.y]} tone="accent" show={main} trim={[6, 6]} />}
      <Label x={SOFT.x + 150} y={SOFT.y} size="sm" tone="accent" anchor="start" wrap={270} show={main && hasSoft && !removed} delay={0.6}>
        opens by looking up the name a.txt
      </Label>
      <Label x={SOFT.x + 230} y={SOFT.y} size="sm" tone="danger" anchor="start" show={main && removed} delay={0.6}>
        a.txt? gone
      </Label>

      {/* the current command */}
      <Label x={TX} y={700} size="sm" mono anchor="start" tone="muted" show={s in CMD} delay={0.1}>
        {CMD[s] ?? ''}
      </Label>
      <Label x={840} y={DATA.y + 120} size="sm" tone="success" show={s === 7} delay={0.4}>
        cat hard.txt → hi
      </Label>
      <Label x={840} y={DATA.y + 200} size="sm" tone="danger" show={s === 7} delay={0.8}>
        {'cat soft.txt →\nno such file'}
      </Label>

      {/* hard vs soft */}
      <Box x={270} y={380} w={420} h={300} tone="info" fill="surface" show={s === 8} />
      <Label x={270} y={265} size="md" tone="info" show={s === 8}>hard link</Label>
      <Label x={270} y={390} size="sm" tone="muted" wrap={360} show={s === 8} delay={0.3}>
        Another name for the same inode. Survives deleting the other name. Same file system only; not for directories.
      </Label>
      <Box x={730} y={380} w={420} h={300} tone="accent" fill="surface" show={s === 8} delay={0.4} />
      <Label x={730} y={265} size="md" tone="accent" show={s === 8} delay={0.4}>soft link</Label>
      <Label x={730} y={390} size="sm" tone="muted" wrap={360} show={s === 8} delay={0.7}>
        Its own small file holding a path. Can point to directories and other disks. Breaks when the target moves.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 9} delay={0.2}>
        A directory maps names to inodes; an inode holds everything but the name. A hard link is a second name for the inode; a soft link stores a path.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Names, inodes and blocks',
  steps: [
    { caption: 'We create a file: `echo hi > a.txt`. It feels like one thing, but the **file system**, the part of the operating system that organises the disk, stores it as three separate pieces.', duration: 10500 },
    { caption: 'Piece one: the **directory**. A folder is just a table mapping **names** to **inode numbers**. The name `a.txt` maps to inode 42 (number illustrative).', duration: 10000 },
    { caption: 'Piece two: the **inode** (index node), a record of everything about the file **except its name**: owner, permissions, size, a **link count** of names pointing at it, and where the data lives.', duration: 12500 },
    { caption: 'Piece three: the **data blocks**, fixed-size chunks of the disk holding the actual bytes. The inode records which blocks belong to the file.', duration: 9500 },
    { caption: '`ln a.txt hard.txt` makes a **hard link**: a second directory entry pointing at the **same inode**. Both names are equally real. The link count becomes **2**.', duration: 11000 },
    { caption: '`ln -s a.txt soft.txt` makes a **soft link** (symbolic link): a separate tiny file with its own inode, whose content is just the path `"a.txt"`. Opening it follows that path.', duration: 12000 },
    {
      caption: '`rm a.txt` removes a **name**, not the file. The row disappears and the link count drops to 1. Inode 42 and its data survive. But soft.txt still holds the path "a.txt", which is gone: a **dangling link**.',
      duration: 14000,
      checkpoint: {
        prompt: 'We run rm a.txt. Afterwards, which of these still prints "hi"?',
        options: ['cat hard.txt only', 'cat soft.txt only', 'Both', 'Neither'],
        answer: 0,
        explanation: 'rm only deletes the name a.txt. hard.txt still names inode 42, so the data is there. soft.txt holds the path a.txt, which no longer exists.',
      },
    },
    { caption: 'So `cat hard.txt` prints hi, and `cat soft.txt` fails. The data is freed only when the link count reaches **0** and no running program still has the file open.', duration: 11000 },
    { caption: 'Trade-offs: a hard link is another name for the same inode and must stay on the same file system. A soft link holds a path, so it can point anywhere, but breaks when the target moves.', duration: 12000 },
    { caption: 'The interview answer: an **inode** stores a file\'s metadata and data locations, but not its name. A **hard link** is another name for the same inode; a **soft link** is a file holding a path, which dangles if that path is deleted.', duration: 12000 },
  ],
  Scene,
});
