import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.what-is-algorithm',
  title: 'Data structure vs algorithm',
  assumes: 'what Big-O means; Python lists',
  chapters: [{ slug: 'shelf-and-recipe', title: 'The shelf and the recipe', load: () => import('./chapters/01-shelf-and-recipe') }],
});
