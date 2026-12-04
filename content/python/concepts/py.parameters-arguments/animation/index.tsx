import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.parameters-arguments',
  title: 'Parameters vs arguments, positional vs keyword',
  assumes: 'Python 3',
  chapters: [{ slug: 'sockets-and-plugs', title: 'Sockets and plugs', load: () => import('./chapters/01-sockets-and-plugs') }],
});
