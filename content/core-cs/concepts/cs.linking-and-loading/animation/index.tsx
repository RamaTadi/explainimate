import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.linking-and-loading',
  title: 'Linker, loader, static vs dynamic linking',
  assumes: 'a C program on Linux; the same ideas apply on other systems',
  chapters: [{ slug: 'from-pieces-to-process', title: 'From pieces to a process', load: () => import('./chapters/01-from-pieces-to-process') }],
});
