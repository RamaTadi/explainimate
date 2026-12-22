'use client';
import { Box, Label, Meter, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   old app info · new app success · /v1 endpoint ink · /v2 endpoint accent
 *   response in flight warning · a broken client danger
 * Names, emails and traffic levels are illustrative.
 */

const OLD_Y = 250;
const NEW_Y = 540;
const APP_X = 130;
const EP_X = 840;

const PAYLOAD_V1: Record<number, string> = { 0: '{"name":"Ana Lee"}', 1: '{"name":"Ana Lee","email":"a@x.io"}', 2: '{"first_name":"Ana","last_name":"Lee"}', 3: '{"name":"Ana Lee","email":"a@x.io"}' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 5;
  const v1Payload = c.pick(PAYLOAD_V1);
  const broken = s === 2;
  const twoVersions = s >= 3 && main;
  const oldSub = c.pick<string>({ 0: 'reads name: OK', 1: 'ignores email: OK', 2: 'no name: broken', 3: 'reads name: OK' });
  const v1Traffic = c.pick<number>({ 0: 0.9, 4: 0.55, 5: 0.04 });

  return (
    <>
      <SceneTitle sub="add freely; break only behind a new version">API versioning</SceneTitle>

      {/* old app and /v1 */}
      <NetNode kind="client" x={APP_X} y={OLD_Y} size={90} label="old app" sub={main ? oldSub : undefined} tone={broken ? 'danger' : 'info'} glow={broken} show={main} />
      <Box x={EP_X} y={OLD_Y} w={220} h={70} label="/v1/users/7" sub={s >= 4 ? 'deprecated' : undefined} dashed={s >= 4} mono labelSize="sm" tone="ink" fill="soft" show={main} />
      {main && <Travel key={`p1-${s}`} path={[[EP_X - 130, OLD_Y], [445, OLD_Y]]} label={v1Payload} size="xs" tone={broken ? 'danger' : 'warning'} delay={0.5} duration={1.4} />}
      <Label x={445} y={OLD_Y - 60} size="xs" tone="success" show={s === 1} delay={1.8}>
        a new field was added: old apps ignore it
      </Label>
      <Label x={445} y={OLD_Y - 60} size="xs" tone="danger" show={broken} delay={1.8}>
        name was renamed: the old app finds nothing
      </Label>

      {/* new app and /v2 */}
      <Swimlane x={700} y={140} w={280} h={520} title="server" tone="muted" show={twoVersions} />
      <Label x={840} y={400} size="xs" tone="muted" show={twoVersions} delay={0.6}>
        one database underneath
      </Label>
      <NetNode kind="client" x={APP_X} y={NEW_Y} size={90} label="new app" sub="reads first_name: OK" tone="success" show={twoVersions} delay={0.3} />
      <Box x={EP_X} y={NEW_Y} w={220} h={70} label="/v2/users/7" mono labelSize="sm" tone="accent" fill="soft" glow={s === 3} show={twoVersions} delay={0.3} />
      {twoVersions && <Travel key={`p2-${s}`} path={[[EP_X - 130, NEW_Y], [445, NEW_Y]]} label={'{"first_name":"Ana","last_name":"Lee"}'} size="xs" tone="warning" delay={1} duration={1.4} />}

      {/* steps 4-5: deprecate and retire v1 */}
      <Meter x={140} y={700} w={720} h={18} value={v1Traffic} tone={s === 5 ? 'success' : 'info'} label="requests still reaching /v1" valueLabel={s === 5 ? 'near zero: retire' : s === 4 ? 'falling' : ''} duration={2} show={s >= 4 && main} />

      {/* step 6: the rules */}
      <Table
        x={60}
        y={180}
        columns={['change', 'old clients', 'so']}
        colW={[360, 220, 300]}
        rowH={66}
        rows={[
          ['add an optional field', 'ignore it', 'same version'],
          ['add a new endpoint', 'never call it', 'same version'],
          ['rename / remove a field', 'break', 'new version'],
          ['change a field type', 'break', 'new version'],
          ['make an input required', 'break', 'new version'],
        ]}
        highlightRows={{ 0: 'success', 2: 'danger' }}
        show={s === 6}
      />
      <Label x={500} y={420} size="md" wrap={820} show={s === 7} delay={0.2}>
        Additive changes keep old clients working. Breaking changes go out as a new version beside the old one, which retires once its traffic is gone.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Old clients keep working',
  steps: [
    { caption: 'A phone app installed last year calls `GET /v1/users/7` and reads the `name` field. You cannot force every user to update that app, so it will keep calling for a long time.', duration: 11000 },
    { caption: 'You **add** a field, `email`. The old app reads `name` as before and ignores the field it does not know. Adding is **backward compatible**: old clients keep working.', duration: 11000 },
    {
      caption: 'Now you **rename** `name` into `first_name` and `last_name`, in place. The old app looks for `name`, finds nothing, and breaks. Renaming, removing or retyping a field is a **breaking change**.',
      duration: 12500,
      checkpoint: {
        prompt: 'The server replaces "name" with "first_name" and "last_name" in the same endpoint. What happens to the old app that reads "name"?',
        options: ['It keeps working', 'It breaks: the field it needs is gone', 'It updates itself'],
        answer: 1,
        explanation: 'The old app was written against the old shape. Removing or renaming a field it reads breaks it, which is why breaking changes need a new version.',
      },
    },
    { caption: 'The fix: keep `/v1` exactly as it was and publish the new shape at **`/v2`**. Old apps call v1, new apps call v2. Both are served by the same database; v1 just answers in the old shape.', duration: 12500 },
    { caption: 'Now retire v1 politely: announce a **deprecation** date, a warning that it will stop working, and watch how many requests still reach it.', duration: 10000 },
    { caption: 'When v1 traffic is close to zero, switch it off. Every version you keep is code to maintain, so versions are for real breaking changes only.', duration: 10000 },
    { caption: 'The rule: adding optional fields or new endpoints is safe in the same version. Renaming, removing or retyping a field, or requiring a new input, needs a new version.', duration: 11000 },
    { caption: 'The interview answer: clients you don\'t control keep using the old shape. Additive changes are backward compatible; breaking changes ship as `/v2` beside `/v1`, and `/v1` retires once its traffic is gone.', duration: 11000 },
  ],
  Scene,
});
