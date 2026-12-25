'use client';
import { Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   coordinator info · participant databases ink · messages in flight warning
 *   "yes" vote and commit success · "no" vote, abort and crash danger · held locks warning
 */

const CO: Point = [500, 235];
const P: Point[] = [[250, 500], [750, 500]];
const NAMES = ['Orders DB', 'Payments DB'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 6;
  const noRun = s === 5;
  const crash = s === 6;

  const status = (i: number): [string, Tone] => {
    if (s === 0) return [i === 0 ? 'insert order #7' : 'debit $100', 'muted'];
    if (s === 1) return ['asked to prepare', 'muted'];
    if (noRun) return i === 1 ? ['votes NO: rolled back', 'danger'] : ['ABORT: rolled back', 'danger'];
    if (s === 4) return ['COMMIT: done, unlocked', 'success'];
    if (crash) return ['prepared, locked, waiting…', 'danger'];
    return ['prepared · rows locked', 'warning'];
  };
  const down = (from: Point, to: Point): Point[] => [[from[0], from[1] + 60], [to[0], to[1] - 60]];
  const up = (from: Point, to: Point): Point[] => [[from[0], from[1] - 60], [to[0], to[1] + 60]];

  return (
    <>
      <SceneTitle sub="everyone promises first, then everyone commits">Two-phase commit</SceneTitle>

      <NetNode kind="server" x={CO[0]} y={CO[1]} size={100} label="coordinator" tone={crash ? 'danger' : 'info'} glow={s === 4 || crash} show={main} />
      {P.map((p, i) => (
        <NetNode key={NAMES[i]} kind="db" x={p[0]} y={p[1]} size={100} label={NAMES[i]} tone={noRun && i === 1 ? 'danger' : 'ink'} show={main} />
      ))}
      {P.map((p, i) => (
        <Label key={`st${i}`} x={p[0]} y={p[1] + 110} size="sm" tone={status(i)[1]} show={main} delay={s === 2 || s === 4 || s === 5 ? 1.4 : 0.2}>
          {status(i)[0]}
        </Label>
      ))}
      <Label x={500} y={140 + 520} size="sm" tone="muted" wrap={820} show={s === 0} delay={0.6}>
        both writes or neither: a crash between them must not leave an order without a payment
      </Label>

      <Label x={940} y={360} anchor="end" size="sm" tone="info" weight={650} show={s >= 1 && s <= 6}>
        {s === 4 ? 'phase 2: commit' : s === 5 ? 'phase 2: abort' : 'phase 1: prepare'}
      </Label>

      {/* phase 1: prepare and vote */}
      {(s === 1 || s === 5 || s === 6) && P.map((p, i) => <Travel key={`prep${s}${i}`} path={down(CO, p)} label="PREPARE" size="xs" tone="warning" absorb delay={0.3 + i * 0.15} duration={1.2} />)}
      {(s === 2 || s === 6) && P.map((p, i) => <Travel key={`yes${s}${i}`} path={up(p, CO)} label="YES" size="xs" tone="success" absorb delay={s === 6 ? 1.7 + i * 0.15 : 0.3 + i * 0.2} duration={1.2} />)}
      <Label x={CO[0] + 90} y={CO[1] - 20} anchor="start" size="sm" tone="success" show={s === 3}>
        votes: YES, YES
      </Label>

      {/* phase 2: the decision */}
      {s === 4 && P.map((p, i) => <Travel key={`com${i}`} path={down(CO, p)} label="COMMIT" size="xs" tone="success" absorb delay={0.3} duration={1.2} />)}
      {s === 5 && <Travel key="no" path={up(P[1]!, CO)} label="NO" size="xs" tone="danger" absorb delay={1.7} duration={1.1} />}
      {s === 5 && P.map((p, i) => <Travel key={`ab${i}`} path={down(CO, p)} label="ABORT" size="xs" tone="danger" absorb delay={3} duration={1.1} />)}
      <Label x={CO[0] + 90} y={CO[1] - 20} anchor="start" size="sm" tone="danger" weight={650} show={crash} delay={3.2}>
        crashed before deciding
      </Label>
      <Label x={500} y={690} size="sm" tone="danger" wrap={860} show={crash} delay={3.8}>
        they promised to commit, but don&apos;t know the decision: they keep the locks and wait
      </Label>

      <Table
        x={60}
        y={170}
        columns={['two-phase commit', '']}
        colW={[360, 520]}
        rowH={66}
        rows={[
          ['+ all or nothing', 'across several databases'],
          ['− blocks', 'if the coordinator dies after the votes'],
          ['− holds locks', 'for two network round trips'],
          ['− everyone must take part', 'each database needs "prepare"'],
        ]}
        highlightRows={{ 0: 'success', 1: 'danger' }}
        show={s === 7}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={s === 7} delay={0.6}>
        fine inside one system you control; across independent services, sagas are the usual choice
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        2PC asks every participant to prepare and vote; it commits only on unanimous yes and aborts otherwise. It is atomic, but a coordinator crash after the votes leaves participants blocked holding locks.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Prepare, then commit',
  steps: [
    { caption: 'Placing order #7 means inserting a row in the Orders database **and** debiting $100 in the Payments database. Each database can commit its own **transaction** alone, but we need both or neither.', duration: 11500 },
    { caption: 'Two-phase commit adds a **coordinator**. **Phase 1, prepare:** it sends PREPARE to every participant.', duration: 8500 },
    { caption: 'Each participant does its work, saves it to disk, **locks** the rows it touched, and votes YES. A YES is a promise: "I can commit this, even after a restart."', duration: 11000 },
    {
      caption: 'Both votes are in, and both are YES.',
      duration: 7000,
      checkpoint: {
        prompt: 'Both participants voted YES. What does the coordinator send?',
        options: ['COMMIT to Orders only', 'COMMIT to both', 'Nothing: they commit on their own'],
        answer: 1,
        explanation: 'Unanimous YES is the only case that commits, and the decision goes to every participant. A participant never decides alone after voting.',
      },
    },
    { caption: '**Phase 2, commit:** on unanimous YES the coordinator records its decision and sends COMMIT to both. Each commits and releases its locks. The order and the payment exist together.', duration: 11000 },
    { caption: 'Another run: Payments finds too little money and votes NO. One NO is enough: the coordinator sends ABORT to everyone, and Orders rolls back its prepared insert. Neither change happens.', duration: 12000 },
    { caption: 'The weak spot. Both vote YES, then the coordinator crashes before sending a decision. The participants promised, so they cannot abort, and they cannot commit without knowing the other voted YES. They **block**, holding locks, until the coordinator returns.', duration: 15000 },
    { caption: 'So 2PC gives all-or-nothing across databases, but it blocks on a coordinator crash, holds locks for two round trips, and needs every participant to support prepare. Across independent services, teams usually prefer a saga.', duration: 12500 },
    { caption: 'The interview answer: a coordinator asks every participant to prepare and vote, commits only if all say yes and aborts otherwise. It is atomic, but if the coordinator dies after the votes, participants stay blocked holding locks.', duration: 12000 },
  ],
  Scene,
});
