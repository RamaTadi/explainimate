import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.dict-methods',
  title: "Dict methods: get, items, update, setdefault",
  assumes: 'Python 3',
  chapters: [{ slug: 'get-items-update', title: "get, items, update, setdefault", load: () => import('./chapters/01-get-items-update') }],
});
