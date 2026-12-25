'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const code = (level: string) => `import logging
logging.basicConfig(level=logging.${level},
    format="%(asctime)s %(levelname)s %(message)s")
logging.debug("raw row: %s", row)
logging.info("loaded 120 rows")
logging.warning("3 rows had no price")
logging.error("could not save report")`;

const PRINT_CODE = `print("raw row:", row)
print("loaded 120 rows")
print("3 rows had no price")
print("could not save report")`;

interface Msg {
  level: string;
  rank: number;
  text: string;
  tone: Tone;
  time: string;
}

const MSGS: Msg[] = [
  { level: 'DEBUG', rank: 0, text: 'raw row: ...', tone: 'faint', time: '10:15:02' },
  { level: 'INFO', rank: 1, text: 'loaded 120 rows', tone: 'info', time: '10:15:02' },
  { level: 'WARNING', rank: 2, text: '3 rows had no price', tone: 'warning', time: '10:15:02' },
  { level: 'ERROR', rank: 3, text: 'could not save report', tone: 'danger', time: '10:15:02' },
];

const CHIP_X = 110;
const chipY = (i: number) => 450 + i * 66;
const GATE_X = 330;
const LOG_X = 680;

function Scene() {
  const c = useLessonClock();
  const logView = c.during(0, 5);
  const threshold = c.during(5, 5) ? 2 : 1;
  const flowing = c.during(3, 5);
  const landed = c.during(4, 5);
  const kept = MSGS.filter((m) => m.rank >= threshold);
  const printView = c.at(6);
  return (
    <>
      <SceneTitle sub="every message has a level; one threshold decides what is kept">logging vs print</SceneTitle>

      <CodeBlock
        x={30}
        y={125}
        w={940}
        lineH={34}
        code={code(threshold === 2 ? 'WARNING' : 'INFO')}
        show={logView}
        highlight={c.pick({ 0: [4, 5, 6, 7], 1: [4, 5, 6, 7], 2: [2], 3: [], 5: [2] })}
        highlightTone={c.during(5, 5) ? 'accent' : 'accent'}
        focus={c.during(0, 2) || c.during(5, 5)}
      />

      {/* level chips */}
      {MSGS.map((m, i) => (
        <Box key={m.level} x={CHIP_X} y={chipY(i)} w={170} h={50} label={m.level} mono labelSize="sm" tone={m.tone} fill="soft" show={logView && c.at(1)} />
      ))}
      <Label x={CHIP_X} y={700} size="xs" tone="faint" show={logView && c.during(1, 1)}>
        least → most serious
      </Label>

      {/* the threshold gate */}
      <Box x={GATE_X} y={549} w={150} h={250} tone="accent" fill="soft" glow={c.during(2, 2) || c.during(5, 5)} show={logView && c.at(2)} />
      <Label x={GATE_X} y={700} size="sm" mono weight={650} tone="accent" show={logView && c.at(2)}>
        {threshold === 2 ? 'filter ≥ WARNING' : 'filter ≥ INFO'}
      </Label>
      {MSGS.map((m, i) => {
        const pass = m.rank >= threshold;
        return (
          <Arrow
            key={m.level}
            from={[CHIP_X + 88, chipY(i)]}
            to={[pass ? LOG_X - 270 : GATE_X - 80, chipY(i)]}
            tone={pass ? m.tone : 'danger'}
            dashed={!pass}
            show={logView && flowing}
          />
        );
      })}
      {MSGS.map((m, i) => (
        <Label key={m.level} x={GATE_X} y={chipY(i)} size="xs" weight={650} tone="danger" show={logView && flowing && m.rank < threshold}>
          dropped
        </Label>
      ))}

      {/* the log */}
      <Box x={LOG_X} y={549} w={540} h={250} tag="log: screen or a file" tone="faint" fill="surface" show={logView && c.at(3)} />
      {kept.map((m, i) => (
        <Label key={m.level} x={LOG_X - 255} y={460 + i * 50} anchor="start" size="sm" mono tone={m.tone === 'faint' ? 'muted' : m.tone} show={logView && landed}>
          {`${m.time} ${m.level} ${m.text}`}
        </Label>
      ))}
      <Label x={LOG_X} y={700} size="xs" tone="faint" show={logView && landed}>
        time shortened; the real stamp has the date too
      </Label>

      {/* print comparison */}
      <CodeBlock x={30} y={135} w={560} lineH={40} code={PRINT_CODE} show={printView} />
      <Box x={800} y={240} w={340} h={180} tag="output: always all of it" tone="faint" fill="surface" show={printView} />
      {MSGS.map((m, i) => (
        <Label key={m.level} x={645} y={180 + i * 40} anchor="start" size="sm" mono tone="ink" show={printView}>
          {m.text}
        </Label>
      ))}
      <Label x={500} y={430} size="sm" weight={620} tone="danger" wrap={900} show={printView}>
        no level · no time · no filter
      </Label>
      <Label x={500} y={490} size="sm" tone="muted" wrap={900} show={printView}>
        to quiet a print you must delete it
      </Label>
      <Label x={500} y={580} size="md" weight={620} tone="accent" wrap={900} show={c.at(7)}>
        logging: a level on every message, one threshold to turn it up or down
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Levels through a filter',
  steps: [
    { caption: 'A program reports what it is doing with the **`logging`** module. Each call names how important the message is: `debug`, `info`, `warning`, `error`.' },
    { caption: 'These are **levels**, from least to most serious: DEBUG for developer detail, INFO for normal progress, WARNING for something odd, ERROR for a failure. (CRITICAL sits above ERROR.)' },
    { caption: '`basicConfig(level=logging.INFO)` sets the **threshold**: keep INFO and anything more serious. Think of it as a filter every message must pass.' },
    {
      caption: 'All four messages head for the filter. The debug message is below INFO, so it is **dropped**. The other three pass.',
      checkpoint: {
        prompt: 'The threshold is INFO. Which of the four messages get through?',
        options: ['All four', 'INFO, WARNING and ERROR', 'Only ERROR'],
        answer: 1,
        explanation: 'A threshold keeps its own level and everything more serious. DEBUG is the only level below INFO.',
      },
    },
    { caption: 'The kept messages land in the log. The `format` setting stamps each one with the **time** and **level**, and the log can be the screen or a file.' },
    { caption: 'In production, change one word: `level=logging.WARNING`. Now only problems are kept. **None of the logging calls changed.** With no setting at all, the threshold is WARNING too.', duration: 8500 },
    { caption: 'Compare `print`. Every print always appears: no level to tell an error from chatter, no time, and no filter. The only way to quiet one is to delete it.' },
    { caption: 'So: `print` for a quick experiment, `logging` for a program people run. Each message gets a level, and a single threshold turns the detail up or down.' },
  ],
  Scene,
});
