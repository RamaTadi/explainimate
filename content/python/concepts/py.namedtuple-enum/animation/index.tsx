import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.namedtuple-enum',
  title: 'namedtuple',
  assumes: 'Python 3',
  chapters: [{ slug: 'a-tuple-with-names', title: 'A tuple with names', load: () => import('./chapters/01-a-tuple-with-names') }],
});
