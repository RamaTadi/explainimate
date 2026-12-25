import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.what-happens-when-url',
  title: 'What happens when you type a URL',
  assumes: 'A modern browser loading an HTTPS page',
  chapters: [{ slug: 'enter-to-pixels', title: 'From Enter to pixels', load: () => import('./chapters/01-enter-to-pixels') }],
});
