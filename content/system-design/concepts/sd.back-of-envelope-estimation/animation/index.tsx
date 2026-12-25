import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.back-of-envelope-estimation',
  title: 'Back-of-envelope estimation',
  assumes: 'A photo-sharing app, illustrative numbers',
  chapters: [{ slug: 'users-to-petabytes', title: 'Users to petabytes', load: () => import('./chapters/01-users-to-petabytes') }],
});
