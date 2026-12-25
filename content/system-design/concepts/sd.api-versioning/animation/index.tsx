import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.api-versioning',
  title: 'Versioning and backward compatibility',
  assumes: 'HTTP APIs with JSON',
  chapters: [{ slug: 'old-clients-keep-working', title: 'Old clients keep working', load: () => import('./chapters/01-old-clients-keep-working') }],
});
