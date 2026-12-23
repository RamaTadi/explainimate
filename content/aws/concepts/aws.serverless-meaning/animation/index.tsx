import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.serverless-meaning',
  title: 'What serverless means',
  assumes: 'what cloud computing is',
  chapters: [{ slug: 'servers-out-of-view', title: 'Servers out of view', load: () => import('./chapters/01-servers-out-of-view') }],
});
