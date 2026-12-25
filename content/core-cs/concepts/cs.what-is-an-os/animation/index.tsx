import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.what-is-an-os',
  title: 'What an operating system does',
  assumes: 'A general-purpose OS such as Linux, Windows or macOS',
  chapters: [{ slug: 'the-layer-in-the-middle', title: 'The layer in the middle', load: () => import('./chapters/01-the-layer-in-the-middle') }],
});
