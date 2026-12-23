'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   parent class / caller code ink · Rectangle object info · Square object accent
 *   broken promise / wrong result danger · correct result and the fix success
 */

const RECT_CODE = `class Rectangle:
    def set_width(self, w):
        self.w = w
    def set_height(self, h):
        self.h = h
    def area(self):
        return self.w * self.h`;

const SQUARE_CODE = `class Square(Rectangle):
    def set_width(self, w):
        self.w = self.h = w
    def set_height(self, h):
        self.w = self.h = h`;

const RESIZE = `def resize(r):
    r.set_width(5)
    r.set_height(4)
    return r.area()  # expect 20`;

const U = 44; // illustrative drawing scale: one unit of length
const SHAPE_C: [number, number] = [780, 400];

// object size [w, h] in units, per step
const SIZE: Record<number, [number, number]> = { 1: [5, 4], 3: [5, 5], 4: [4, 4] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = s <= 4;
  const size = SIZE[s] ?? [5, 4];
  const isSquare = s >= 2;
  const bad = s === 4;

  return (
    <>
      <SceneTitle sub="a subclass must work anywhere its parent does">Liskov substitution</SceneTitle>

      {/* left: code */}
      <CodeBlock x={40} y={150} w={540} code={RECT_CODE} highlight={[2, 3, 4, 5]} highlightTone="info" show={s === 0} />
      <CodeBlock x={40} y={150} w={540} code={SQUARE_CODE} highlight={[3, 5]} highlightTone="accent" show={s === 2} />
      <CodeBlock x={40} y={190} w={540} code={RESIZE} highlight={c.pick({ 1: [2, 3, 4], 3: [2], 4: [3, 4] })} highlightTone={bad ? 'danger' : 'ink'} focus show={s === 1 || s === 3 || s === 4} />
      <Label x={310} y={530} size="sm" tone="muted" wrap={520} show={s === 0} delay={0.6}>
        {'Implicit promise: setting the height leaves the width alone.'}
      </Label>
      <Label x={310} y={460} size="sm" tone="muted" wrap={520} show={s === 2} delay={0.6}>
        {'"A square is a rectangle", so it inherits, and changes both sides to stay square.'}
      </Label>

      {/* right: the object being resized */}
      <Box key={isSquare ? 'sq' : 'rect'} x={SHAPE_C[0]} y={SHAPE_C[1]} w={size[0] * U} h={size[1] * U} label={isSquare ? 'Square' : 'Rectangle'} sub={`${size[0]} × ${size[1]}`} labelSize="sm" tone={bad ? 'danger' : isSquare ? 'accent' : 'info'} fill="soft" glow={bad || s === 1} glowTone={bad ? 'danger' : 'success'} show={code && s !== 0 && s !== 2} />
      <Label x={SHAPE_C[0]} y={180} size="sm" tone="muted" show={s === 3}>set_width(5): both sides become 5</Label>
      <Label x={SHAPE_C[0]} y={180} size="sm" tone="danger" show={s === 4}>set_height(4): width changes too!</Label>
      <Label x={SHAPE_C[0]} y={600} size="md" weight={650} tone="success" show={s === 1} delay={0.8}>area = 20 ✓</Label>
      <Label x={SHAPE_C[0]} y={600} size="md" weight={650} tone="danger" show={s === 4} delay={0.8}>area = 16 ✗ (expected 20)</Label>

      {/* principle */}
      <Box x={500} y={300} w={820} h={120} tone="ink" show={s === 5} />
      <Label x={500} y={300} size="md" wrap={760} show={s === 5}>
        Anywhere a Rectangle works, a subclass object must work too.
      </Label>
      <Label x={500} y={440} size="sm" tone="muted" wrap={820} show={s === 5} delay={0.6}>
        A subclass keeps every promise of its parent: it may not demand more, or deliver less.
      </Label>
      <Label x={500} y={520} size="sm" tone="danger" wrap={820} show={s === 5} delay={1.2}>
        Square broke "height leaves width alone". Nothing crashed; the caller was silently wrong.
      </Label>

      {/* fix */}
      <Box x={500} y={230} w={240} h={72} label="Shape" sub="promises only area()" labelSize="sm" tone="ink" show={s === 6} />
      <Arrow from={[330, 380]} to={[450, 268]} trim={4} tone="muted" show={s === 6} delay={0.5} />
      <Arrow from={[670, 380]} to={[550, 268]} trim={4} tone="muted" show={s === 6} delay={0.5} />
      <Box x={330} y={420} w={260} h={80} label="Rectangle(w, h)" sub="sizes fixed at creation" labelSize="sm" tone="success" fill="soft" show={s === 6} delay={0.4} />
      <Box x={670} y={420} w={260} h={80} label="Square(side)" sub="sizes fixed at creation" labelSize="sm" tone="success" fill="soft" show={s === 6} delay={0.6} />
      <Label x={500} y={560} size="sm" tone="success" wrap={820} show={s === 6} delay={1.2}>
        Siblings, not parent and child: neither can break the other's promise.
      </Label>
      <Label x={500} y={640} size="sm" tone="muted" wrap={860} show={s === 6} delay={1.8}>
        Warning signs: a method overridden to raise "not supported"; callers needing isinstance checks.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        A subclass must work anywhere its parent does, keeping all its promises. Inherit by behaviour, not by real-world wording.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Square meets Rectangle',
  steps: [
    { caption: 'A `Rectangle` has separate `set_width` and `set_height`. Users of it rely on a quiet **promise**: setting the height leaves the width alone.', duration: 9500 },
    { caption: '`resize(r)` is written for rectangles: set width 5, set height 4, expect area 20. Given a `Rectangle`, it gets **20**.', duration: 9500 },
    { caption: 'In maths a square is a rectangle, so `Square` inherits from `Rectangle`. To stay square, it overrides both setters to change **both sides**.', duration: 10500 },
    { caption: 'Now pass a `Square` to the same `resize`. `set_width(5)` makes it 5 × 5. So far it looks fine.', duration: 8500 },
    {
      caption: '`set_height(4)` also sets the width to 4. The area is **16**, not 20. Nothing crashed, the types look right, and the caller is silently wrong.',
      duration: 12000,
      checkpoint: {
        prompt: 'The Square is now 5 × 5. `resize` calls `set_height(4)` and then `area()`. What does it return?',
        options: ['20', '25', '16', 'It raises an error'],
        answer: 2,
        explanation: 'Square.set_height sets both sides to 4, so the area is 4 × 4 = 16. The caller expected 20.',
      },
    },
    { caption: 'The **Liskov substitution principle**: an object of a subclass must work **anywhere its parent is expected**. It must keep every promise the parent makes: demand no more, deliver no less. `Square` broke one.', duration: 13000 },
    { caption: 'The fix: inherit by **behaviour**, not real-world wording. Make `Rectangle` and `Square` siblings under a `Shape` that only promises `area()`, with sizes set once when created. No promise left to break.', duration: 13000 },
    { caption: 'The interview answer: LSP says a subclass must be substitutable for its parent without breaking callers. A Square that changes both sides breaks code that resizes Rectangles, so it should not inherit from a mutable Rectangle.', duration: 11500 },
  ],
  Scene,
});
