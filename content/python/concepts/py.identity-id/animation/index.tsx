import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.identity-id',
  title: "id() and object identity",
  assumes: 'Python 3',
  chapters: [{ slug: 'the-tag-stays-with-the-object', title: "The tag stays with the object", load: () => import('./chapters/01-the-tag-stays-with-the-object') }],
});
