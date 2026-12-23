'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   working copy $LATEST muted (dashed: editable) · published versions ink · new version info
 *   the alias accent · requests in flight warning · bad release danger · layer success
 */

const VY = 290;
const LATEST: Point = [150, VY];
const V1: Point = [450, VY];
const V2: Point = [740, VY];
const ALIAS: Point = [595, 560];
const CALLER: Point = [150, 560];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 5;

  // where does prod point, and with what weights?
  const toV1 = s >= 3 && s <= 5 && s !== 6;
  const toV2 = s === 4;
  const w1 = s === 4 ? '90%' : '100%';

  return (
    <>
      <SceneTitle sub="versions are snapshots, an alias is a pointer">Versions, aliases, layers</SceneTitle>

      {/* versions row */}
      <Box x={LATEST[0]} y={LATEST[1]} w={200} h={90} label="$LATEST" sub="editable copy" mono tone={s === 0 ? 'danger' : 'muted'} dashed fill="surface" glow={s === 0} glowTone="danger" show={main} />
      <Box x={V1[0]} y={V1[1]} w={200} h={90} label="version 1" sub="frozen" tone="ink" fill="surface" glow={s === 1} glowTone="ink" show={main && s >= 1} />
      <Box x={V2[0]} y={V2[1]} w={200} h={90} label="version 2" sub="frozen" tone={s === 5 ? 'danger' : 'info'} fill="soft" glow={s === 2} glowTone="info" show={main && s >= 2} />
      {s === 1 && <Travel key="pub1" path={[[LATEST[0] + 100, VY], [V1[0] - 100, VY]]} label="publish" size="xs" tone="warning" duration={1.1} delay={0.2} absorb />}
      {s === 2 && <Travel key="pub2" path={[[LATEST[0] + 100, VY - 70], [V2[0] - 100, VY - 70]]} label="publish" size="xs" tone="warning" duration={1.4} delay={0.2} absorb />}
      <Label x={500} y={480} size="sm" tone="danger" wrap={800} show={s === 0} delay={0.6}>
        Callers run whatever was saved last. A bad edit is live at once, and there is nothing to go back to.
      </Label>

      {/* the alias and its caller */}
      <NetNode kind="lb" x={CALLER[0]} y={CALLER[1]} size={80} label="API Gateway" show={main && s >= 3} />
      <Box x={ALIAS[0]} y={ALIAS[1]} w={220} h={80} label="alias: prod" sub="my-fn:prod" tone="accent" fill="soft" glow={s === 3 || s === 5} glowTone="accent" show={main && s >= 3} />
      <Arrow from={[CALLER[0] + 46, CALLER[1]]} to={[ALIAS[0] - 114, ALIAS[1]]} tone="faint" label="calls prod" labelSize="xs" show={main && s >= 3} />
      <Arrow from={[ALIAS[0] - 40, ALIAS[1] - 42]} to={[V1[0] + 10, VY + 48]} tone="accent" label={w1} labelSize="sm" show={main && toV1} delay={s === 5 ? 0.8 : 0} />
      <Arrow from={[ALIAS[0] + 40, ALIAS[1] - 42]} to={[V2[0] - 10, VY + 48]} tone="accent" label="10%" labelSize="sm" show={main && toV2} />

      {/* step 4: traffic split */}
      {s === 4 &&
        [0, 1, 2, 3, 4].map((i) => (
          <Travel
            key={`rq${i}`}
            path={[[CALLER[0] + 46, CALLER[1]], [ALIAS[0] - 114, ALIAS[1]], i === 3 ? [V2[0] - 10, VY + 48] : [V1[0] + 10, VY + 48]]}
            label={i === 3 ? 'to v2' : 'req'}
            size="xs"
            tone="warning"
            duration={1.8}
            delay={0.5 + i * 0.6}
            absorb
          />
        ))}
      <Label x={V2[0]} y={VY - 80} size="xs" tone="info" show={s === 4} delay={1.6}>
        a small share tries it first
      </Label>

      {/* step 5: rollback */}
      <Label x={V2[0]} y={VY - 80} size="xs" tone="danger" show={s === 5}>
        errors rising
      </Label>
      <Label x={ALIAS[0]} y={ALIAS[1] + 80} size="sm" tone="accent" show={s === 5} delay={1.2}>
        rollback = move the pointer back
      </Label>

      {/* step 6: layers */}
      <Box x={280} y={300} w={260} h={100} label="resize()" sub="its own code only" tone="ink" fill="surface" show={s === 6} />
      <Box x={720} y={300} w={260} h={100} label="thumbnail()" sub="its own code only" tone="ink" fill="surface" show={s === 6} delay={0.2} />
      <Box x={500} y={540} w={560} h={90} label="layer: image libraries" sub="version 3" tone="success" fill="soft" show={s === 6} delay={0.6} glow={s === 6} glowTone="success" />
      <Arrow from={[400, 494]} to={[300, 352]} tone="success" label="attached" labelSize="xs" show={s === 6} delay={1.2} />
      <Arrow from={[600, 494]} to={[700, 352]} tone="success" label="attached" labelSize="xs" show={s === 6} delay={1.4} />
      <Label x={500} y={650} size="sm" tone="muted" wrap={820} show={s === 6} delay={1.8}>
        Shared libraries packaged once; each function ships only its own code.
      </Label>

      <Label x={500} y={390} size="md" wrap={860} show={s === 7} delay={0.2}>
        Versions are frozen snapshots; an alias is a pointer callers use. Release, canary and rollback are pointer moves.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Move the pointer, not the code',
  steps: [
    { caption: 'Without versions, every caller runs `$LATEST`, the copy you edit. Save a bug and it is live at once, with no older copy to return to.', duration: 9000 },
    { caption: '**Publishing a version** freezes the current code and settings into a numbered snapshot: version 1. It can never change; you keep editing `$LATEST`.', duration: 10000 },
    { caption: 'You fix something and publish again: **version 2**. Both snapshots now exist side by side.', duration: 7500 },
    { caption: 'An **alias** is a named pointer to one version. API Gateway calls `my-fn:prod`, never a number, and `prod` points at version 1.', duration: 9500 },
    { caption: 'To release gradually, give the alias **weights**: 90% of requests go to version 1 and 10% to version 2. Sending a small share first is a **canary release**.', duration: 11000 },
    {
      caption: 'Version 2 starts throwing errors. The fix: point `prod` back to version 1 at 100%. Nothing is rebuilt and callers change nothing.',
      duration: 10500,
      checkpoint: {
        prompt: 'During the 10% trial, version 2 starts failing. What is the quickest safe rollback?',
        options: ['Rebuild and redeploy the old code into $LATEST', 'Point the prod alias back to version 1', 'Change every caller to call version 1'],
        answer: 1,
        explanation: 'Callers use the alias, so moving the alias pointer is an instant rollback.',
      },
    },
    { caption: 'A **layer** solves a different problem: a zip of shared libraries that several functions attach. Both image functions use one image-library layer, and each ships only its own code.', duration: 11000 },
    { caption: 'The interview answer: versions are frozen snapshots; an alias such as prod points at one and callers use it, so release, canary and rollback are pointer moves. Layers share libraries.', duration: 10000 },
  ],
  Scene,
});
