'use client';
import { Box, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   landing folder info · ledger accent · archive muted · duplicates danger
 *   files arriving warning · a correction (new contents) success · waiting / deadline warning
 */

const LAND = { x: 40, y: 140, w: 460, h: 290 };
const ARCH = { x: 40, y: 470, w: 440, h: 240 };
const DUP = { x: 520, y: 470, w: 440, h: 240 };
const SLOT: Point = [270, 270];
const DROP: Point = [270, 120];
const archSlot = (k: number): Point => [260, 592 + k * 54];
const DUP_SLOT: Point = [740, 592];

const F14 = 'orders_2026-12-14.csv';
const F15 = 'orders_2026-12-15.csv';

/** Ledger rows by step: [file, fingerprint]. Fingerprints are illustrative, shortened hashes. */
const LEDGER: Record<number, string[][]> = {
  0: [],
  1: [[F14, 'a91f']],
  3: [[F14, 'a91f'], [F15, '7c2e']],
  5: [[F14, 'a91f'], [F15, '3b80']],
};

function FileChip({ id, label, at, tone, show, delay = 0 }: { id: string; label: string; at: Point; tone: Tone; show: boolean; delay?: number }) {
  return <Box key={id} x={at[0]} y={at[1]} w={340} h={46} label={label} labelSize="sm" mono tone={tone} fill="soft" show={show} delay={delay} />;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 5;
  const ledger = c.pick(LEDGER);

  return (
    <>
      <SceneTitle sub="load each file exactly once, as the day in its name">Ingesting a daily file drop</SceneTitle>

      <Swimlane x={LAND.x} y={LAND.y} w={LAND.w} h={LAND.h} title="landing/" sub="files waiting to be loaded" tone="info" active={s === 0 || s === 2 || s === 4} show={main} />
      <Swimlane x={ARCH.x} y={ARCH.y} w={ARCH.w} h={ARCH.h} title="archive/" sub="loaded, kept as a record" tone="muted" active={s === 1 || s === 3} show={main} />
      <Swimlane x={DUP.x} y={DUP.y} w={DUP.w} h={DUP.h} title="archive/duplicates/" sub="repeats, never loaded" tone="danger" active={s === 4} focusDelay={2.2} show={main} />

      {/* the ledger */}
      <Table
        x={530}
        y={190}
        label="ledger: files already loaded"
        columns={['file', 'hash']}
        colW={[325, 105]}
        rowH={46}
        rows={ledger}
        rowKeys={ledger.map((r) => r[0]!)}
        highlightRows={s === 4 ? { 1: 'danger' } : s === 5 ? { 1: 'success' } : s === 1 ? { 0: 'accent' } : s === 3 ? { 1: 'accent' } : {}}
        show={main}
      />
      <Label x={750} y={360} size="xs" tone="faint" show={main && s >= 1}>
        hash: made from contents (illustrative)
      </Label>

      {/* 14 Dec: on time */}
      {s === 0 && <Travel key="d14" path={[DROP, SLOT]} label="drop" tone="warning" absorb />}
      <FileChip id="f14" label={F14} at={s === 0 ? SLOT : archSlot(0)} tone={s === 0 ? 'warning' : 'muted'} show={main} delay={s === 0 ? 1 : s === 1 ? 0.3 : 0} />
      <Label x={270} y={340} size="sm" tone="info" wrap={400} show={s === 0} delay={1.4}>
        holds orders FOR 14 December
      </Label>

      {/* 15 Dec: late */}
      <Label x={270} y={250} size="sm" tone="warning" wrap={440} show={s === 2}>
        06:00: no 15 Dec file yet, wait
      </Label>
      <Label x={270} y={300} size="sm" tone="danger" wrap={420} show={s === 2} delay={1}>
        09:00 deadline passed: alert
      </Label>
      {s === 2 && <Travel key="d15" path={[DROP, [SLOT[0], 365]]} label="10:30" tone="warning" absorb delay={2} />}
      <FileChip id="f15" label={F15} at={s === 2 ? [SLOT[0], 365] : archSlot(1)} tone={s === 2 ? 'warning' : s === 5 ? 'success' : 'muted'} show={main && s >= 2} delay={s === 2 ? 3 : s === 3 ? 0.3 : 0} />
      <Label x={270} y={410} size="xs" tone="muted" show={s === 3} delay={0.8}>
        loaded as 15 Dec, even though it came late
      </Label>

      {/* 15 Dec again: an exact repeat */}
      {s === 4 && <Travel key="dup" path={[DROP, SLOT]} label="again" tone="warning" absorb />}
      {s === 4 && <Travel key="dupmove" path={[SLOT, [740, SLOT[1]], DUP_SLOT]} label="7c2e" tone="danger" absorb delay={1.4} duration={1.2} />}
      <FileChip id="f15dup" label={F15} at={DUP_SLOT} tone="danger" show={s >= 4 && s <= 5} delay={s === 4 ? 2.6 : 0} />
      <Label x={740} y={660} size="sm" tone="danger" show={s === 4} delay={2.8}>
        same name, same fingerprint
      </Label>

      {/* 15 Dec corrected: different contents */}
      {s === 5 && <Travel key="fix" path={[DROP, SLOT]} label="fixed" tone="success" absorb />}
      <Box x={270} y={290} w={420} h={110} tone="success" fill="soft" show={s === 5} delay={1}>
        <Label y={-22} size="sm" tone="success">same name, NEW fingerprint</Label>
        <Label y={20} size="sm" tone="ink">replace 15 Dec: delete, reload</Label>
      </Box>

      {/* summary */}
      <Table
        x={60}
        y={190}
        columns={['file arrives…', 'do this']}
        colW={[300, 580]}
        rowH={64}
        rows={[
          ['on time', 'load as the day in its name, archive'],
          ['late', 'wait, alert at deadline, load when it lands'],
          ['twice, same contents', 'archive as duplicate, do not load'],
          ['twice, new contents', "replace that day's data"],
        ]}
        highlightRows={{ 2: 'danger', 3: 'success' }}
        show={s === 6}
      />
    </>
  );
}

export default defineChapter({
  title: 'Late, twice, or corrected',
  steps: [
    { caption: 'A partner drops one file per day into the **landing folder**. Its name carries the **business date**: `orders_2026-12-14.csv` holds orders *for* 14 December, whenever it arrives.', duration: 10000 },
    { caption: 'The pipeline looks in landing, checks the **ledger** (a table of files already loaded), sees this name is new, loads it, records its fingerprint and moves the file to the **archive**. Landing is empty again: nothing pending.', duration: 12000 },
    { caption: 'Next morning the 06:00 run finds no file for 15 December. It does not load "nothing" and report success: it **waits**, checks again and alerts someone at the 09:00 deadline. The file finally lands at 10:30.', duration: 12000 },
    { caption: 'The late file is loaded as **15 December**, the date in its name, not the day it arrived. The ledger gains a row, and the file is archived.', duration: 9000 },
    {
      caption: 'The partner re-sends the 15 December file by mistake. Same name, same fingerprint: the ledger says it is already loaded, so it goes to **duplicates** and is not loaded. Revenue is not doubled.',
      duration: 12000,
      checkpoint: {
        prompt: 'The 15 December file arrives a second time with identical contents. What should the pipeline do?',
        options: ['Load it again: more data is better', 'See it in the ledger and archive it as a duplicate', 'Delete the first load and keep only this one'],
        answer: 1,
        explanation: 'Loading it again would double that day\'s orders. The ledger shows the same name and fingerprint, so it is set aside, not loaded.',
      },
    },
    { caption: 'Later a **corrected** file arrives: same name, but a different fingerprint, because the contents changed. Never append it. **Replace** 15 December: delete that day\'s rows, load the new file, update the ledger.', duration: 12000 },
    { caption: 'The interview answer: name files by business date, wait for them with a deadline and an alert, and keep a ledger of loaded files with a content fingerprint. Archive exact repeats, replace the day for a correction, archive everything you process.', duration: 12000 },
  ],
  Scene,
});
