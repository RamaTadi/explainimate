'use client';
import { Arrow, Box, Cells, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CHARS = ['c', 'a', 'f', 'é'];
const CODES = [99, 97, 102, 233];
const BYTES = [99, 97, 102, 195, 169];
const GARBLED = ['c', 'a', 'f', 'Ã', '©'];

function Scene() {
  const c = useLessonClock();
  const rows = !c.at(7);
  const wrong = c.during(6, 6);
  return (
    <>
      <SceneTitle sub="str is text, bytes is numbers 0–255">Text, bytes and encoding</SceneTitle>

      <Cells values={CHARS} x={305} y={220} cell={90} gap={10} label="str (characters)" highlight={c.during(2, 3) ? { 3: 'accent' } : {}} show={rows} />

      <Cells values={CODES} x={305} y={385} cell={90} gap={10} indices={false} label="code points" highlight={c.during(2, 3) ? { 3: 'accent' } : {}} show={c.at(1) && rows} />

      <Cells
        values={wrong ? GARBLED : BYTES}
        keys={['b0', 'b1', 'b2', 'b3', 'b4']}
        x={255}
        y={535}
        cell={90}
        gap={10}
        indices={false}
        label={wrong ? 'decoded with latin-1' : 'bytes (UTF-8)'}
        highlight={c.during(3, 3) ? { 3: 'accent', 4: 'accent' } : wrong ? { 3: 'danger', 4: 'danger' } : c.during(5, 5) ? { 0: 'success', 1: 'success', 2: 'success', 3: 'success', 4: 'success' } : {}}
        show={c.at(3) && rows}
      />

      <Label x={500} y={630} size="sm" mono tone="accent" show={c.during(4, 4)}>
        "café".encode("utf-8")  →  b'caf\xc3\xa9'
      </Label>
      <Label x={500} y={672} size="sm" tone="muted" show={c.during(4, 4)}>
        len(text) = 4, len(bytes) = 5
      </Label>
      <Label x={500} y={635} size="sm" mono tone="success" show={c.during(5, 5)}>
        b.decode("utf-8")  →  "café"
      </Label>
      <Label x={500} y={635} size="sm" mono tone="danger" show={wrong}>
        b.decode("latin-1")  →  "cafÃ©"
      </Label>
      <Label x={500} y={678} size="sm" tone="muted" wrap={860} show={wrong}>
        each byte of é read as its own character
      </Label>

      {/* the pipeline: decode at the edge, encode at the edge */}
      <Box x={170} y={380} w={220} h={90} label="bytes in" mono tone="muted" show={c.at(7)} />
      <Box x={500} y={380} w={220} h={90} label="str" mono tone="accent" glow={c.during(7, 7)} show={c.at(7)} />
      <Box x={830} y={380} w={220} h={90} label="bytes out" mono tone="muted" show={c.at(7)} />
      <Arrow from={[280, 380]} to={[390, 380]} trim={0} label="decode" show={c.at(7)} />
      <Arrow from={[610, 380]} to={[720, 380]} trim={0} label="encode" show={c.at(7)} />
      <Label x={500} y={490} size="sm" tone="muted" wrap={800} show={c.at(7)}>
        file, network, database
      </Label>
      <Label x={500} y={580} size="md" weight={620} tone="success" wrap={860} show={c.at(8)}>
        Same encoding on both sides. Name it: "utf-8".
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Text to bytes and back',
  steps: [
    { caption: 'Inside Python, `"café"` is a **str**: text made of four characters. But files and networks cannot store "characters". They store **bytes**: numbers from 0 to 255.' },
    { caption: 'Every character has a **code point**, a number that names it in Unicode, the world-wide table of characters. `c` is 99 and `é` is 233.' },
    { caption: 'The code point is just a name. We still need a rule for writing it as bytes. That rule is called an **encoding**.' },
    { caption: '**UTF-8**, the most common encoding, writes plain English letters as one byte each. `é` does not fit that way, so UTF-8 writes it as **two** bytes: 195 and 169.', duration: 7000 },
    { caption: '`.encode("utf-8")` turns text into bytes. Python prints them as `b\'caf\\xc3\\xa9\'`: the `b` means bytes, and `\\xc3` is how it shows a byte that is not a plain letter. Four characters became five bytes.' },
    {
      caption: '`.decode("utf-8")` reads the bytes back with the **same** rule and rebuilds `"café"`.',
      checkpoint: {
        prompt: 'The bytes carry no label saying which encoding made them. What happens if you decode them with a different encoding, such as latin-1?',
        options: ['Python detects UTF-8 and fixes it', 'You get garbled text (or an error)', 'Nothing: all encodings are the same'],
        answer: 1,
        explanation: 'Bytes are only numbers. A different rule reads the two bytes of é as two separate characters, so the text comes out wrong. Some encodings raise a UnicodeDecodeError instead.',
      },
    },
    { caption: 'Decoded with latin-1, the two bytes of `é` become two wrong characters: `"cafÃ©"`. Nothing crashed, but the text is garbled. This is the classic bug when one side writes UTF-8 and the other reads with another rule.', duration: 8000 },
    { caption: 'The habit that avoids it: **decode** bytes into `str` as soon as data comes in, work with `str` inside your program, and **encode** only when data goes out.' },
    { caption: '`str` is text, `bytes` is numbers. Encoding and decoding must use the same rule, so always name it, usually `"utf-8"`.', duration: 6500 },
  ],
  Scene,
});
