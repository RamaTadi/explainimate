import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.bytes-and-encoding',
  title: "Text, bytes and encoding (str vs bytes, UTF-8)",
  assumes: 'Python 3',
  chapters: [{ slug: 'text-to-bytes', title: "Text to bytes and back", load: () => import('./chapters/01-text-to-bytes') }],
});
