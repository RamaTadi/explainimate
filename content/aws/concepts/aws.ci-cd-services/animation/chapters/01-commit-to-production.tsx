'use client';
import { Arrow, Box, CodeBlock, Label, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   developer and stages ink · CodePipeline (the conveyor) info · the commit / artifact in flight warning
 *   a stage that passed success · the stage running now accent · a failed test danger · servers muted
 */

const ROW_Y = 350;
const STAGES = [
  { id: 'src', label: 'Source', sub: 'Git repo', x: 115 },
  { id: 'build', label: 'Build & test', sub: 'CodeBuild', x: 300 },
  { id: 'stg', label: 'Staging', sub: 'CodeDeploy', x: 485 },
  { id: 'gate', label: 'Approval', sub: 'the gate', x: 670 },
  { id: 'prod', label: 'Production', sub: 'CodeDeploy', x: 855 },
];
// how far the good commit has travelled at each step (index of the last stage reached)
const REACHED: Record<number, number> = { 0: 0, 1: 0, 2: 1, 3: 1, 4: 2, 5: 3, 6: 4, 7: 4 };

const BUILDSPEC = `phases:
  build:
    commands:
      - pip install -r requirements.txt
      - pytest
      - zip -r app.zip .`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const failed = s === 3;
  const reach = REACHED[s] ?? 0;

  const tone = (i: number): Tone => {
    if (failed && i === 1) return 'danger';
    if (failed && i > 1) return 'faint';
    if (i === reach && s >= 1) return 'accent';
    if (i < reach) return 'success';
    return 'muted';
  };
  const prev = s === 4 ? 1 : Math.max(0, reach - 1);

  return (
    <>
      <SceneTitle sub="every commit takes the same path">CI/CD on AWS</SceneTitle>

      <NetNode kind="user" x={115} y={175} size={60} tone="ink" show={s <= 6} />
      <Label x={165} y={175} anchor="start" size="sm" tone="muted" show={s <= 1 || s === 3 || s === 4} delay={0.2}>
        {s === 3 ? 'git push (a bug slipped in)' : s === 4 ? 'git push (the fix)' : 'git push'}
      </Label>

      <Swimlane x={20} y={250} w={960} h={200} tone="info" active={s === 1} show={s >= 1 && s <= 6} />
      <Label x={960} y={225} anchor="end" size="sm" weight={650} tone="info" show={s >= 1 && s <= 6}>
        CodePipeline
      </Label>
      {STAGES.map((st, i) => (
        <Box key={st.id} x={st.x} y={ROW_Y + 20} w={168} h={96} tone={s === 0 && i > 0 ? 'faint' : tone(i)} fill="soft" label={st.label} sub={st.sub} labelSize="sm" glow={(s >= 1 && i === reach && !failed) || (failed && i === 1)} glowTone={failed ? 'danger' : 'accent'} show={s <= 6 && (s >= 1 || i === 0)} delay={s === 1 ? i * 0.25 : 0} />
      ))}
      {STAGES.slice(1).map((st, i) => (
        <Arrow key={`a${st.id}`} from={[STAGES[i]!.x + 84, ROW_Y + 20]} to={[st.x - 84, ROW_Y + 20]} tone={failed && i >= 1 ? 'faint' : 'muted'} show={s >= 1 && s <= 6} delay={s === 1 ? 0.2 + i * 0.25 : 0} />
      ))}

      {/* the commit moving along the conveyor */}
      {s === 0 && <Travel key="push0" path={[[115, 205], [115, ROW_Y - 28]]} label="commit" size="xs" tone="warning" absorb delay={0.6} duration={0.9} />}
      {(s === 3 || s === 4) && <Travel key={`push${s}`} path={[[115, 205], [115, ROW_Y - 28]]} size="xs" tone="warning" absorb delay={0.2} duration={0.6} />}
      {s >= 2 && s <= 6 && (
        <Travel key={`ride${s}`} path={STAGES.slice(s === 3 || s === 4 ? 0 : prev, reach + 1).map((st) => [st.x, ROW_Y - 28] as const)} label={s >= 4 ? 'app.zip' : 'commit'} size="xs" tone="warning" delay={s === 3 || s === 4 ? 0.9 : 0.3} duration={s === 4 ? 1.6 : 1} />
      )}

      {/* step 2: what CodeBuild runs */}
      <CodeBlock x={40} y={470} w={560} lineH={32} lineNumbers={false} lang="text" title="buildspec.yml (simplified)" code={BUILDSPEC} highlight={failed ? [5] : s === 2 ? [4, 5, 6] : []} highlightTone={failed ? 'danger' : 'accent'} show={s === 2 || s === 3} delay={0.4} />
      <NetNode kind="storage" x={820} y={600} size={80} tone="warning" label="S3" sub="artifact: app.zip" show={s === 2} delay={1.4} />
      {s === 2 && <Travel key="art" path={[[340, ROW_Y + 70], [780, 600]]} label="app.zip" size="xs" tone="warning" absorb delay={2.2} duration={1.2} />}
      <Label x={800} y={600} size="md" tone="danger" wrap={300} show={failed} delay={1.8}>
        test fails: pipeline stops, nothing deployed
      </Label>

      {/* staging and production servers */}
      {[0, 1].map((k) => (
        <NetNode key={`stg${k}`} kind="server" x={445 + k * 80} y={560} size={60} tone={s >= 4 ? 'success' : 'muted'} show={s >= 4 && s <= 6} delay={s === 4 ? 1.8 + k * 0.2 : 0} />
      ))}
      <Label x={485} y={630} size="xs" tone="muted" show={s >= 4 && s <= 6}>staging: a copy of prod</Label>
      {[0, 1, 2].map((k) => (
        <NetNode key={`prd${k}`} kind="server" x={775 + k * 80} y={560} size={60} tone={s === 6 ? 'success' : 'muted'} show={s >= 4 && s <= 6} delay={s === 6 ? 1.4 + k * 0.2 : 0} />
      ))}
      <Label x={855} y={630} size="xs" tone="muted" show={s >= 4 && s <= 6}>production</Label>
      <Label x={670} y={240 + 230} size="xs" tone="accent" show={s === 5} delay={0.8}>
        a person approves
      </Label>

      <Label x={500} y={420} size="md" wrap={860} show={s === 7} delay={0.2}>
        CodePipeline orchestrates · CodeBuild builds and tests · CodeDeploy releases. A red test stops everything; a gate guards production.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'From commit to production',
  steps: [
    { caption: 'A developer pushes a commit. **CI** (continuous integration) means every commit is built and tested automatically. **CD** (continuous delivery) means whatever passes is released automatically too.', duration: 10500 },
    { caption: '**CodePipeline** is the conveyor belt. It watches the Git repository and moves each commit through fixed **stages**: source, build and test, staging, an approval gate, production.', duration: 10500 },
    { caption: 'In the build stage, **CodeBuild** starts a fresh container and runs the commands in `buildspec.yml`: install, test, package. The result, the **artifact** `app.zip`, is stored in S3 for the next stages.', duration: 12000 },
    {
      caption: 'A later commit breaks a test. `pytest` fails, so the build stage turns red and the pipeline **stops**. Staging and production never see the broken code, and the developer is told within minutes.',
      duration: 11500,
      checkpoint: {
        prompt: 'A new commit makes one unit test fail during the build stage. What reaches the staging servers?',
        options: ['The new code, with the failing test noted in a report', 'Nothing new: the pipeline stops at the failed stage', 'Everything except the file with the failing test'],
        answer: 1,
        explanation: 'A failed stage stops the pipeline. Only commits that pass every check move on, so staging keeps the last good version.',
      },
    },
    { caption: 'The fix is pushed and passes. **CodeDeploy** takes the artifact and installs it on the **staging** servers, a copy of production where final checks run. It works the same for EC2, ECS or Lambda.', duration: 11500 },
    { caption: 'Before production sits a **gate**: a manual approval, or automated checks on staging. The artifact waits here until it is approved.', duration: 9000 },
    { caption: 'Approved: CodeDeploy releases the same artifact to **production**, ideally a few servers at a time with automatic rollback. Production is changed only by the pipeline, never by hand.', duration: 11000 },
    { caption: 'The interview answer: CodePipeline orchestrates the stages, CodeBuild builds and tests in a fresh container, CodeDeploy rolls the artifact out to EC2, ECS or Lambda. A failing test stops the pipeline, and a gate guards production.', duration: 12000 },
  ],
  Scene,
});
