import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.cors-and-same-origin',
  title: 'CORS and same-origin policy',
  assumes: 'Web pages calling HTTP APIs from the browser',
  chapters: [{ slug: 'the-browser-decides', title: 'The browser decides', load: () => import('./chapters/01-the-browser-decides') }],
});
