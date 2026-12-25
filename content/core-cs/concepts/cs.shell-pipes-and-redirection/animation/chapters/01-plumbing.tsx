'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   programs (grep, wc) ink · stdout data in flight warning · the pipe and files info
 *   the terminal muted · error messages (stderr) danger · exit code 0 success
 * app.log is illustrative: five lines, two of them contain ERROR.
 */

const CMD: Record<number, string> = {
  0: 'grep ERROR app.log',
  1: 'grep ERROR app.log | wc -l',
  2: 'grep ERROR app.log > errors.txt',
  3: 'grep ERROR app.log >> errors.txt',
  4: 'grep ERROR missing.log > out.txt',
  5: 'grep ERROR app.log && echo found',
};

const GREP: [number, number] = [190, 330];
const WC: [number, number] = [500, 330];
const TERM: [number, number] = [820, 330];
const FILE: [number, number] = [820, 560];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const scene = s <= 5;
  const piped = s === 1;
  const toFile = s >= 2 && s <= 4;
  const fileLines = c.pick<string>({ 2: 'ERROR disk full\nERROR timeout', 3: 'ERROR disk full\nERROR timeout\nERROR disk full\nERROR timeout', 4: '(empty)' });
  const term = c.pick<string>({ 0: 'ERROR disk full\nERROR timeout', 1: '2', 2: '(nothing)', 4: 'grep: missing.log:\nNo such file', 5: 'ERROR disk full\nERROR timeout\nfound' });
  const exit = c.pick<string>({ 0: '', 4: '$? = 2  (error)', 5: 'grep exit code: 0' });
  const out = piped ? WC : GREP;

  return (
    <>
      <SceneTitle sub="the shell wires programs to each other and to files">pipes and redirection</SceneTitle>

      {CMD[s] && <CodeBlock key={`cmd${s}`} x={60} y={150} w={880} lineH={44} lang="bash" lineNumbers={false} code={`$ ${CMD[s]}`} show />}

      {/* the programs */}
      <Box x={GREP[0]} y={GREP[1]} w={230} h={100} label="grep ERROR" sub="keeps matches" labelSize="sm" mono tone="ink" fill="surface" show={scene} />
      <Label x={GREP[0] - 115} y={GREP[1] - 66} size="xs" tone="faint" anchor="start" show={scene}>
        1 = stdout · 2 = stderr
      </Label>
      <Box x={WC[0]} y={WC[1]} w={200} h={100} label="wc -l" sub="counts lines" labelSize="sm" mono tone="ink" fill="surface" show={piped} />

      {/* the pipe */}
      <Arrow from={[GREP[0] + 115, GREP[1]]} to={[WC[0] - 100, WC[1]]} tone="info" label="pipe |" width="bold" show={piped} />
      {piped && <Travel key="p1" path={[[GREP[0] + 115, GREP[1]], [WC[0] - 100, WC[1]]]} label="ERROR disk full" size="xs" tone="warning" absorb duration={1} delay={0.4} />}
      {piped && <Travel key="p2" path={[[GREP[0] + 115, GREP[1]], [WC[0] - 100, WC[1]]]} label="ERROR timeout" size="xs" tone="warning" absorb duration={1} delay={1.4} />}
      <Label x={345} y={410} size="xs" tone="faint" wrap={300} show={piped} delay={2.4}>
        both programs run at the same time
      </Label>

      {/* stdout to the terminal */}
      <Box x={TERM[0]} y={TERM[1]} w={280} h={150} tag="terminal" label="" tone="muted" fill="surface" show={scene} />
      <Label key={`term${s}`} x={TERM[0]} y={TERM[1]} size="sm" mono tone={s === 4 ? 'danger' : 'ink'} show={scene && Boolean(term)} delay={s === 4 ? 1.4 : 1.5}>
        {term}
      </Label>
      {(s === 0 || s === 1 || s === 5) && <Travel key={`t${s}`} path={[[out[0] + (piped ? 100 : 115), out[1]], [TERM[0] - 140, TERM[1]]]} label="stdout" size="xs" tone="warning" absorb duration={1} delay={piped ? 2.6 : 0.4} />}

      {/* stdout to a file */}
      <Box x={FILE[0]} y={FILE[1]} w={280} h={170} tag={s === 4 ? 'out.txt' : 'errors.txt'} label="" tone="info" fill="soft" show={toFile} glow={s === 3} glowTone="info" />
      <Label key={`file${s}`} x={FILE[0]} y={FILE[1]} size="xs" mono tone="ink" show={toFile} delay={1.4}>
        {fileLines}
      </Label>
      {toFile && s !== 4 && <Travel key={`f${s}`} path={[[GREP[0], GREP[1] + 50], [GREP[0], FILE[1]], [FILE[0] - 140, FILE[1]]]} label={s === 3 ? '>> append' : '> replace'} size="xs" tone="warning" absorb duration={1.2} delay={0.3} />}
      <Label x={FILE[0]} y={FILE[1] + 110} size="xs" tone="faint" show={s === 2} delay={1.8}>
        emptied first, then written
      </Label>

      {/* stderr is not moved by > */}
      {s === 4 && <Travel key="err" path={[[GREP[0] + 115, GREP[1] - 30], [TERM[0] - 140, TERM[1] - 30]]} label="stderr" size="xs" tone="danger" absorb duration={1} delay={0.4} />}
      <Label x={500} y={680} size="sm" tone="danger" wrap={860} show={s === 4} delay={1.8}>
        &gt; moved only stdout. Errors use stderr; redirect them with 2&gt;
      </Label>

      {/* exit codes */}
      {exit && <Box key={`exit${s}`} x={GREP[0]} y={520} w={260} h={70} label={exit} labelSize="sm" mono tone={s === 5 ? 'success' : 'danger'} fill="soft" show delay={s === 4 ? 2.4 : 1.2} glow glowTone={s === 5 ? 'success' : 'danger'} />}
      <Label x={GREP[0]} y={610} size="xs" tone="faint" wrap={300} show={s === 5} delay={1.8}>
        0 = success, so &amp;&amp; runs echo
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 6} delay={0.2}>
        | connects stdout to the next stdin, both running at once. &gt; writes stdout to a file, replacing it; &gt;&gt; appends; 2&gt; moves errors. Exit code 0 = success, in $?.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Shell plumbing',
  steps: [
    { caption: '`grep ERROR app.log` prints the lines of the file that contain ERROR. Like every program it has **stdout** (descriptor 1) for normal output and **stderr** (descriptor 2) for errors. Both go to the terminal by default.', duration: 11500 },
    { caption: 'A **pipe** `|` connects grep\'s stdout to the stdin (standard input) of `wc -l`, which counts lines. Both programs run at the same time; lines stream through a kernel buffer. Only wc\'s answer, **2**, reaches the screen.', duration: 13000 },
    { caption: '`>` points stdout at a **file**. The shell empties `errors.txt` first, then grep writes into it. Nothing appears on the screen.', duration: 10000 },
    {
      caption: '`>>` **appends**: the new lines go after the old ones. `errors.txt` now has **4** lines.',
      duration: 10000,
      checkpoint: {
        prompt: 'errors.txt holds the 2 matching lines. You run the same grep again, but with >> errors.txt. How many lines does the file have now?',
        options: ['2, the file is replaced', '4, the new lines are added at the end', '0, the file is emptied'],
        answer: 1,
        explanation: '>> opens the file in append mode, so the old 2 lines stay and 2 more are added. With > the file would be emptied first and end with 2.',
      },
    },
    { caption: 'Now the file is missing. The error message still appears on screen: it goes to **stderr**, and `>` only moved stdout. Use `2>` to redirect errors too.', duration: 11500 },
    { caption: 'Every command ends with an **exit code**: **0 means success**, anything else failure. grep returned 2 for the error; with a match it returns 0. `$?` shows the last code, and `&&` runs the next command only after a 0.', duration: 12500 },
    { caption: 'The interview answer: a pipe connects one command\'s stdout to the next one\'s stdin and both run at once. `>` sends stdout to a file, overwriting it; `>>` appends; `2>` moves stderr. Exit code 0 means success.', duration: 11000 },
  ],
  Scene,
});
