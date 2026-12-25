import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.context-switch',
  title: 'Context switch',
  assumes: 'A general-purpose OS such as Linux, macOS or Windows',
  chapters: [{ slug: 'save-and-load', title: 'Save A, load B', load: () => import('./chapters/01-save-and-load') }],
});
