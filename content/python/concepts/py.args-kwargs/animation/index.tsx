import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.args-kwargs',
  title: '*args, **kwargs and unpacking in calls',
  assumes: 'Python 3',
  chapters: [{ slug: 'leftovers-pour-in', title: 'Leftovers pour into a tuple and a dict', load: () => import('./chapters/01-leftovers-pour-in') }],
});
