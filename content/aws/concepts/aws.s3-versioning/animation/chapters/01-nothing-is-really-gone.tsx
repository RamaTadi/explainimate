'use client';
import { Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the app ink · the current version accent · noncurrent (older) versions info
 *   the delete marker danger · requests in flight warning · a restored read success
 * Version IDs are shortened and illustrative; real ones are long random strings.
 */

const APP: Point = [110, 360];
const SX = 520;
const TOP = 290;
const GAP = 96;
const OUT_X = 840;

type V = { id: string; label: string; kind: 'data' | 'marker' };
const V1: V = { id: 'v1', label: 'report.csv  v1', kind: 'data' };
const V2: V = { id: 'v2', label: 'report.csv  v2', kind: 'data' };
const DM: V = { id: 'dm', label: 'delete marker', kind: 'marker' };

const toStack: Point[] = [[APP[0] + 50, APP[1]], [SX - 170, TOP]];
const toOut: Point[] = [[SX + 170, TOP], [OUT_X - 118, TOP]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s >= 1 && s <= 5;
  // the version stack, newest first
  const stack = c.pick<V[]>({ 1: [V1], 2: [V2, V1], 3: [DM, V2, V1], 5: [V2, V1] });
  const get = c.pick<[string, Tone] | null>({ 0: null, 2: ['v2', 'success'], 3: ['404 Not Found', 'danger'], 4: null, 5: ['v2', 'success'] });

  return (
    <>
      <SceneTitle sub={c.pick({ 0: 'without versioning', 1: 'versioning: Enabled', 6: 'costs and guards' })}>S3 versioning</SceneTitle>

      {/* step 0: an unversioned overwrite destroys the old data */}
      <Box x={330} y={330} w={300} h={64} label="report.csv (old)" labelSize="sm" mono tone="danger" dashed show={s === 0} />
      <Box x={670} y={330} w={300} h={64} label="report.csv (new)" labelSize="sm" mono tone="ink" show={s === 0} delay={1} from="left" />
      <Label x={500} y={450} size="sm" tone="danger" wrap={820} show={s === 0} delay={1.6}>
        A buggy overwrite or delete in a plain bucket loses the old data for good.
      </Label>

      <NetNode kind="client" x={APP[0]} y={APP[1]} size={90} label="your app" show={main} />
      <Swimlane x={340} y={150} w={360} h={440} title="key: report.csv" sub="newest on top" tone="info" show={main} />

      {stack.map((v, i) => {
        const current = i === 0;
        const tone: Tone = v.kind === 'marker' ? 'danger' : current ? 'accent' : 'info';
        return (
          <Box
            key={v.id}
            x={SX}
            y={TOP + i * GAP}
            w={300}
            h={56}
            label={v.label}
            labelSize="sm"
            mono
            tone={tone}
            fill={current ? 'soft' : 'surface'}
            dashed={v.kind === 'marker'}
            glow={(s === 4 && v.kind === 'data') || (s === 5 && current)}
            glowTone={s === 4 ? 'info' : 'success'}
            tag={current ? 'current' : v.kind === 'data' ? 'noncurrent' : undefined}
            show={main}
            delay={(s === 1 && v.id === 'v1') || (s === 2 && v.id === 'v2') || (s === 3 && v.id === 'dm') ? 1.2 : 0}
            from="down"
          />
        );
      })}

      {s === 1 && <Travel key="p1" path={toStack} label="PUT v1" delay={0.2} duration={1} absorb />}
      {s === 2 && <Travel key="p2" path={toStack} label="PUT v2" delay={0.2} duration={1} absorb />}
      {s === 3 && <Travel key="d" path={toStack} label="DELETE" delay={0.2} duration={1} absorb />}
      {s === 5 && <Travel key="dd" path={toStack} label="DELETE marker" delay={0.2} duration={1} absorb />}

      {/* plain GET result */}
      {get && <Travel key={`g-${s}`} path={toOut} label="GET" delay={1.8} duration={0.7} absorb />}
      <Box key={`out-${s}`} x={OUT_X} y={TOP} w={230} h={56} label={get ? get[0] : ''} labelSize="sm" mono tone={get ? get[1] : 'ink'} fill="soft" show={main && !!get} delay={2.5} from="scale" />
      <Label x={OUT_X} y={TOP - 54} size="xs" tone="faint" show={main && !!get} delay={2.5}>
        plain GET returns
      </Label>

      <Label x={OUT_X} y={TOP + 150} size="sm" tone="info" wrap={240} show={s === 4} delay={0.6}>
        v1 and v2 are still stored, and still billed
      </Label>

      {/* step 6 */}
      <Table
        x={70}
        y={180}
        columns={['concern', 'answer']}
        colW={[320, 540]}
        rowH={78}
        rows={[
          ['old versions cost', 'lifecycle expires them'],
          ['permanent delete', 'DELETE with a version ID'],
          ['stolen keys', 'MFA delete: one-time code'],
          ['turn it off later?', 'suspend only, never off'],
        ]}
        highlightCols={{ 0: 'accent' }}
        show={s === 6}
      />

      <Label x={500} y={400} size="md" weight={600} wrap={820} lineHeight={1.4} show={s >= 7}>
        Overwrites add versions; a delete only adds a marker. Remove the marker to restore.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Nothing is really gone',
  steps: [
    { caption: 'In a plain bucket, a PUT to an existing key replaces the object, and a DELETE erases it. A buggy deploy or a wrong script loses the old data for good.', duration: 9000 },
    { caption: 'Turn on **versioning** for the bucket. Now each PUT creates a **version** with its own version ID. `report.csv` gets its first version, v1.', duration: 9000 },
    { caption: 'The app overwrites `report.csv`. S3 stacks **v2** on top as the **current** version; v1 stays underneath as a **noncurrent** version. A plain GET returns v2.', duration: 10000 },
    { caption: 'The app deletes `report.csv`. S3 erases nothing: it adds a **delete marker**, a placeholder that becomes the current version. A plain GET now answers **404 Not Found**.', duration: 11000 },
    {
      caption: 'The object looks gone, but v1 and v2 are still in the stack, still stored and still billed. A GET that names a version ID can read either of them.',
      duration: 10000,
      checkpoint: {
        prompt: 'After the plain DELETE, a GET returns 404. Are v1 and v2 still stored?',
        options: ['No, the delete erased them', 'Yes, only a delete marker was added on top', 'Only v2 is kept'],
        answer: 1,
        explanation: 'A plain delete in a versioned bucket just adds a delete marker. All earlier versions remain until someone deletes them by version ID.',
      },
    },
    { caption: 'To undo the delete, remove the **delete marker** itself. v2 becomes current again and a plain GET returns it. The accident is fully reversed.', duration: 10000 },
    { caption: 'Costs and guards: expire noncurrent versions with a lifecycle rule; only a DELETE naming a version ID is permanent; **MFA delete** (multi-factor authentication delete) demands a one-time code for that; versioning can be suspended, never removed.', duration: 13000 },
    { caption: 'The interview answer: versioning keeps every version of an object. Overwrites add versions, a plain delete only adds a delete marker you can remove to restore, and lifecycle rules plus MFA delete control cost and permanent deletion.', duration: 11000 },
  ],
  Scene,
});
