'use client';
import { Arrow, Box, CodeBlock, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   readable plain data danger (exposed) · scrambled data muted
 *   protection in place success · keys accent · request in flight info
 *   refused request danger
 */

const WIRE_Y = 280;
const DBX = 110;
const LAKEX = 890;
const SCRAMBLED = 'q8#Zt!v2Lx9@pR7';
const GX = 450;
const WX = 820;
const AY = 260;
const IY = 460;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const partA = s <= 3;
  const partB = s === 4 || s === 5;
  const tls = s >= 2;

  return (
    <>
      <SceneTitle sub="in transit, at rest, and at the door">Securing data</SceneTitle>

      {/* part A: the copy from app database to lake */}
      <NetNode kind="db" x={DBX} y={WIRE_Y} label="app database" size={100} show={partA} />
      <NetNode kind="storage" x={LAKEX} y={WIRE_Y} label="data lake" size={100} tone={s === 3 ? 'success' : 'ink'} show={partA} />
      <Arrow from={[175, WIRE_Y]} to={[825, WIRE_Y]} tone={tls && s <= 3 ? 'success' : 'muted'} label={tls ? 'network · TLS on' : 'network'} labelSize="xs" show={partA} draw={false} />
      {(s === 1 || s === 2) && (
        <Travel key={s} path={[[175, WIRE_Y], [825, WIRE_Y]]} label={s === 1 ? 'alice@example.com' : SCRAMBLED} tone={s === 1 ? 'danger' : 'muted'} duration={3} delay={0.4} w={220} absorb />
      )}

      {/* step 0: the three places */}
      {['1 · in transit', '2 · at rest', '3 · access'].map((t, i) => (
        <Box key={t} x={200 + i * 300} y={520} w={240} h={70} label={t} labelSize="sm" tone="accent" fill="soft" show={s === 0} delay={0.6 + i * 0.5} />
      ))}
      <Label x={500} y={620} size="sm" tone="muted" wrap={860} show={s === 0} delay={2.2}>
        each place needs its own defence
      </Label>

      {/* steps 1-2: the eavesdropper */}
      <NetNode kind="user" x={500} y={450} label="eavesdropper" size={80} tone="danger" show={s === 1 || s === 2} />
      <Arrow from={[500, WIRE_Y + 10]} to={[500, 400]} tone="danger" dashed show={s === 1 || s === 2} />
      <Box key={s === 1 ? 'plain' : 'enc'} x={500} y={610} w={440} h={64} label={s === 1 ? 'reads: alice@example.com' : `reads: ${SCRAMBLED}`} mono labelSize="sm" tone={s === 1 ? 'danger' : 'success'} fill="soft" show={s === 1 || s === 2} delay={2.2} />

      {/* step 3: at rest */}
      <Box x={LAKEX - 20} y={440} w={220} h={90} label="files encrypted" sub="on disk" labelSize="sm" tone="success" fill="soft" show={s === 3} delay={0.3} />
      <Box x={560} y={580} w={320} h={90} label="copied disk" sub={`contents: ${SCRAMBLED}`} labelSize="sm" tone="muted" fill="surface" show={s === 3} delay={1.2} />
      <Arrow from={[LAKEX - 90, 490]} to={[725, 570]} tone="danger" dashed label="copied" labelSize="xs" show={s === 3} delay={1.0} />
      <Box x={180} y={440} w={220} h={90} label="key service" sub="keys kept apart" labelSize="sm" tone="accent" fill="soft" show={s === 3} delay={2.0} />
      <Label x={500} y={680} size="sm" tone="muted" wrap={860} show={s === 3} delay={2.6}>
        without the key, the copy is useless
      </Label>

      {/* part B: access control */}
      <NetNode kind="user" x={110} y={AY} label="analyst" size={80} show={partB} />
      <NetNode kind="user" x={110} y={IY} label="intern" size={80} show={partB} />
      <Box x={GX} y={360} w={240} h={280} tone="ink" fill="surface" show={partB} />
      <Label x={GX} y={250} size="sm" weight={700} show={partB}>
        access check
      </Label>
      <Label x={GX} y={300} size="sm" tone={partB ? 'success' : 'muted'} show={partB} delay={1.2}>
        1 logged in? yes
      </Label>
      <Label x={GX} y={345} size="sm" tone={s === 4 ? 'success' : 'danger'} show={partB} delay={1.8}>
        {s === 4 ? '2 granted? yes' : '2 granted? no'}
      </Label>
      <Label x={GX} y={420} size="xs" tone="muted" wrap={210} show={partB} delay={0.4}>
        authentication, then authorization
      </Label>
      <Box x={WX} y={360} w={240} h={160} label="sales" sub="encrypted at rest" mono labelSize="md" tone="success" fill="soft" show={partB} />
      {s === 4 && <Travel key="q" path={[[160, AY], [GX - 120, AY], [WX - 120, 330]]} label="SELECT" tone="info" duration={2} delay={0.4} w={100} absorb />}
      {s === 4 && <Travel key="r" path={[[WX - 120, 390], [GX + 120, 390], [GX - 120, 390], [160, AY + 30]]} label="rows" tone="success" duration={2} delay={2.6} w={90} absorb />}
      {s === 5 && <Travel key="i" path={[[160, IY], [GX - 180, IY]]} label="SELECT" tone="info" duration={1.2} delay={0.4} w={100} />}
      <Label x={GX} y={545} size="md" weight={700} tone="danger" show={s === 5} delay={2.2}>
        permission denied
      </Label>
      <CodeBlock x={60} y={600} w={880} lineH={38} lang="sql" code={'GRANT SELECT ON sales TO analyst;   -- no grant for intern'} show={partB} delay={0.2} />

      {/* summary */}
      <Table
        x={70}
        y={200}
        columns={['threat', 'defence']}
        colW={[340, 520]}
        rowH={72}
        rows={[
          ['network eavesdropper', 'TLS: encryption in transit'],
          ['copied disk or file', 'encryption at rest, keys apart'],
          ['user with no need', 'grants, least privilege'],
          ['"who read this?"', 'access log'],
        ]}
        highlightRows={{ 2: 'success' }}
        show={s >= 6}
      />
    </>
  );
}

export default defineChapter({
  title: 'Three locks',
  steps: [
    { caption: 'A pipeline copies customer data from the app database into the lake. Data must be protected in three places: moving over the network, stored on disk, and when someone asks to read it.', duration: 10000 },
    { caption: 'Without protection, the row crosses networks you do not control as plain text. Anyone listening on the way reads `alice@example.com`.', duration: 9500 },
    { caption: '**Encryption** scrambles data with a secret **key**. With **TLS** (Transport Layer Security, the protection behind `https`), the eavesdropper sees only scrambled bytes. This is **encryption in transit**.', duration: 11500 },
    { caption: '**Encryption at rest**: files are stored scrambled. A copied disk shows nothing useful, because the keys live in a separate **key service**.', duration: 10500 },
    { caption: '**Access control** runs two checks on every query: **authentication** (who are you?) and **authorization** (were you granted this?). The analyst has `GRANT SELECT` on `sales`, so rows come back, decrypted as usual.', duration: 12000 },
    {
      caption: 'The intern logs in fine but has no grant, so the query fails: **permission denied**. Encryption at rest did not stop them: the warehouse decrypts for any query it allows. The missing grant did.',
      duration: 12000,
      checkpoint: {
        prompt: 'The sales files are encrypted at rest. The intern logs in successfully but has no grant on sales. What happens to their query?',
        options: ['Encryption blocks it: the intern sees scrambled data', 'It is refused: no grant means permission denied', 'It succeeds: logging in is enough'],
        answer: 1,
        explanation: 'Encryption at rest protects stolen storage; to a logged-in user the warehouse decrypts as normal. Authorization is what refuses them.',
      },
    },
    { caption: 'Each defence stops a different threat. Give each role only the grants its job needs (**least privilege**), encrypt everywhere, keep keys apart, and log every access.', duration: 9500 },
    { caption: 'The interview answer: TLS for data in transit, encryption at rest with keys in a separate service, and access control with authentication plus least-privilege grants, all logged. Each layer stops a different threat.', duration: 10500 },
  ],
  Scene,
});
