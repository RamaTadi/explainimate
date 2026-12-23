'use client';
import { Arrow, Box, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   object files info · linker accent · executable success · library warning
 *   loader / process memory ink · missing pieces danger
 */

function FileBox({ x, y, w, h, title, lines, tone, show = true, glow, delay = 0, opacity = 1 }: { x: number; y: number; w: number; h: number; title: string; lines: { text: string; tone?: Tone }[]; tone: Tone; show?: boolean; glow?: boolean; delay?: number; opacity?: number }) {
  return (
    <>
      <Box show={show} x={x} y={y} w={w} h={h} tone={tone} fill="soft" tag={title} glow={glow} glowTone={tone} delay={delay} opacity={opacity} />
      {lines.map((l, i) => (
        <Label key={`${title}-${l.text}`} show={show} x={x - w / 2 + 16} y={y - ((lines.length - 1) * 30) / 2 + i * 30} size="xs" mono anchor="start" tone={l.tone ?? 'ink'} delay={delay} opacity={opacity}>
          {l.text}
        </Label>
      ))}
    </>
  );
}

const MEM: { id: string; label: string; tone: Tone; y: number }[] = [
  { id: 'stack', label: 'stack', tone: 'muted', y: 210 },
  { id: 'lib', label: 'libc.so: printf', tone: 'warning', y: 300 },
  { id: 'heap', label: 'heap', tone: 'muted', y: 390 },
  { id: 'data', label: 'data: globals', tone: 'success', y: 480 },
  { id: 'code', label: 'code: main, helper', tone: 'success', y: 570 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const build = s <= 4;
  const missing = s === 2;
  const isStatic = s === 3;
  const isDynamic = s === 4 || s === 5;
  const loading = s === 5;

  const exeLines: { text: string; tone?: Tone }[] = missing
    ? [{ text: 'error: undefined', tone: 'danger' }, { text: 'reference to helper', tone: 'danger' }]
    : isStatic
      ? [{ text: 'main, helper' }, { text: 'printf (copied in)', tone: 'warning' }]
      : isDynamic
        ? [{ text: 'main, helper' }, { text: 'needs: libc.so', tone: 'warning' }]
        : [{ text: 'main, helper' }, { text: 'all holes filled', tone: 'success' }];

  return (
    <>
      <SceneTitle sub="from object files to a running process">Linking and loading</SceneTitle>

      {/* build time */}
      <FileBox show={build} x={190} y={240} w={300} h={110} title="main.o" tone="info" lines={[{ text: 'has:   main' }, { text: 'needs: helper, printf', tone: s === 0 ? 'danger' : 'ink' }]} />
      <FileBox show={build && !missing} x={190} y={420} w={300} h={90} title="util.o" tone="info" lines={[{ text: 'has:   helper' }]} />
      <Label show={missing} x={190} y={420} size="sm" tone="danger">
        util.o left out
      </Label>
      <FileBox show={build && s >= 3} x={190} y={590} w={300} h={90} title="C library" tone="warning" lines={[{ text: 'has:   printf' }]} />

      <Box show={s >= 1 && build} x={480} y={330} w={160} h={70} label="linker" labelSize="sm" tone="accent" fill="soft" glow={s === 1 || s === 2} />
      <Arrow show={s >= 1 && build} from={[340, 260]} to={[400, 315]} tone="faint" />
      <Arrow show={s >= 1 && build && !missing} from={[340, 410]} to={[400, 345]} tone="faint" />
      <Arrow show={s >= 1 && build} from={[560, 330]} to={[640, 330]} tone="faint" />
      <FileBox show={s >= 1 && build} x={790} y={330} w={290} h={110} title={missing ? 'no executable' : 'app (executable)'} tone={missing ? 'danger' : 'success'} lines={exeLines} glow={s === 1 || s === 3 || s === 4} delay={s === 1 || s === 2 ? 1 : 0} />

      {s === 1 && <Travel key="fill" path={[[340, 420], [480, 420], [480, 368]]} label="helper" size="xs" tone="info" duration={0.9} absorb />}
      {isStatic && <Travel key="copy" path={[[340, 590], [790, 590], [790, 388]]} label="printf code" size="xs" tone="warning" duration={1.3} absorb />}
      <Arrow show={s === 4} from={[690, 388]} to={[345, 585]} tone="warning" dashed label="looked up at start" labelSize="xs" />
      <Label show={isStatic} x={790} y={470} size="xs" tone="muted" wrap={300} delay={1.2}>
        bigger file, runs on its own
      </Label>
      <Label show={s === 4} x={790} y={470} size="xs" tone="muted" wrap={300}>
        smaller file, one shared copy of the library
      </Label>

      {/* run time: the loader */}
      <FileBox show={loading} x={200} y={330} w={290} h={110} title="app (executable)" tone="success" lines={exeLines} />
      <Box show={loading} x={200} y={500} w={200} h={70} label="loader" sub="part of the OS" labelSize="sm" tone="ink" fill="surface" />
      <Label show={loading} x={760} y={150} size="xs" tone="faint">
        the new process&apos;s memory
      </Label>
      {MEM.map((m, i) => (
        <Box key={m.id} show={loading} x={760} y={m.y} w={300} h={76} label={m.label} labelSize="sm" mono tone={m.tone} fill={m.tone === 'muted' ? 'none' : 'soft'} delay={m.id === 'code' ? 0.6 : m.id === 'data' ? 0.9 : m.id === 'lib' ? 1.6 : 0.2 + i * 0.1} />
      ))}
      {loading && <Travel key="map1" path={[[345, 330], [520, 330], [520, 570], [608, 570]]} label="map code" size="xs" tone="success" duration={0.8} absorb />}
      {loading && <Travel key="map2" path={[[300, 500], [560, 500], [560, 300], [608, 300]]} label="map libc.so" size="xs" tone="warning" duration={0.9} delay={1.1} absorb />}
      <Label show={loading} x={760} y={680} size="xs" tone="muted" delay={2.2}>
        addresses fixed up, then jump to main
      </Label>

      {[
        { t: 'compile', sub: 'each file → object file', tone: 'info' as Tone },
        { t: 'link', sub: 'fill holes → executable', tone: 'accent' as Tone },
        { t: 'load', sub: 'map into memory → run', tone: 'success' as Tone },
      ].map((b, i) => (
        <Box key={b.t} show={s === 6} x={190 + i * 310} y={380} w={260} h={100} label={b.t} sub={b.sub} tone={b.tone} fill="soft" delay={i * 0.5} />
      ))}
      <Arrow show={s === 6} from={[320, 380]} to={[370, 380]} tone="faint" delay={0.5} />
      <Arrow show={s === 6} from={[630, 380]} to={[680, 380]} tone="faint" delay={1} />
      <Label show={s === 6} x={500} y={520} size="sm" tone="muted" wrap={760} delay={1.4}>
        static: library copied in at link time · dynamic: shared library joined at load time
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'From pieces to a process',
  steps: [
    { caption: 'Each source file is compiled on its own into an **object file**: machine code with holes. `main.o` contains `main`, but it calls `helper` and `printf`, which live elsewhere. Their addresses are not known yet.', duration: 12000 },
    { caption: 'The **linker** takes all the object files, matches every needed name to the file that has it, fills the holes with real addresses, and writes one **executable** file.', duration: 11000 },
    {
      caption: 'Forget to give the linker `util.o`, and nobody has `helper`. The build fails with **"undefined reference to helper"**. It is a build-time error: no program is produced, so nothing runs.',
      duration: 12000,
      checkpoint: {
        prompt: 'main.o calls helper(), but util.o is not passed to the linker. What happens?',
        options: ['The program crashes when helper is called', 'The link step fails with an error, so no program is built', 'helper is quietly skipped'],
        answer: 1,
        explanation: 'The linker must fill every hole. A name nobody provides is an "undefined reference" error at build time.',
      },
    },
    { caption: '`printf` comes from the C library. With **static linking**, the linker copies the library code into the executable. The file is bigger but self-contained; a fix in the library needs a rebuild.', duration: 12000 },
    { caption: 'With **dynamic linking**, the executable only records "needs libc.so", a **shared library**. The file is smaller, one copy of the library serves every program, and updating it fixes them all. But if it is missing, the program cannot start.', duration: 13500 },
    { caption: 'When you run it, the **loader**, part of the operating system, maps the code and data into the new process\'s memory, maps in the shared libraries, fills in their addresses, and jumps to the start of the program.', duration: 13000 },
    { caption: 'Interview answer: the linker combines object files and libraries into one executable by resolving names to addresses. Static linking copies library code in; dynamic linking defers to shared libraries at start-up. The loader puts the program and its libraries into memory and starts it.', duration: 14000 },
  ],
  Scene,
});
