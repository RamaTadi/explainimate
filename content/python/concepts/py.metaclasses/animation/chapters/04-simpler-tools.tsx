'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const SUBCLASS = `registry = {}

class Plugin:
    def __init_subclass__(cls, **kwargs):     # runs for each subclass
        super().__init_subclass__(**kwargs)
        registry[cls.__name__] = cls

class CsvPlugin(Plugin): pass   # registered, no metaclass needed`;
const DECO = `def register(cls):          # a class decorator
    registry[cls.__name__] = cls
    return cls

@register
class JsonPlugin: pass`;

function Scene() {
  const c = useLessonClock();
  const view = c.pick({ 0: 'sub', 2: 'deco', 3: 'answer' });
  return (
    <>
      <SceneTitle sub="reach for the least powerful tool that works">Simpler tools, and the answer</SceneTitle>
      {view === 'sub' && <CodeBlock x={40} y={140} w={920} size="xs" lineH={36} code={SUBCLASS} highlight={c.pick({ 0: [4, 5, 6], 1: [8] })} highlightTone="success" />}
      {view === 'deco' && <CodeBlock x={40} y={140} w={920} size="xs" lineH={36} code={DECO} highlight={[5]} highlightTone="success" />}
      {view === 'answer' && (
        <Box x={500} y={400} w={880} h={260} tone="success" fill="soft" glow>
          <Label size="md" wrap={820}>
            “Classes are objects, and a metaclass is the class of a class; type is the default. A class statement runs the body into a dict, then calls the metaclass to build the class. For registering or validating subclasses I’d use __init_subclass__ or a class decorator first.”
          </Label>
        </Box>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Simpler tools, and the answer',
  steps: [
    { caption: '`__init_subclass__` is a method on a base class that Python calls **every time a subclass is created**. It is the same registry, with no metaclass.' },
    { caption: '`CsvPlugin` is registered just by inheriting from `Plugin`. It is easier to read, and it doesn’t clash with other libraries’ metaclasses.' },
    { caption: 'For a single class, a **class decorator** is simpler still: a function that receives the finished class and returns it.' },
    { caption: 'The interview answer: classes are objects, `type` builds them, and you can say when you would, and wouldn’t, write your own metaclass.', duration: 10000 },
  ],
  Scene,
});
