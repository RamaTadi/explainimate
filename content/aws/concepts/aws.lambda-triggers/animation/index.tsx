import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.lambda-triggers',
  title: 'Event sources and invocation types',
  assumes: 'AWS Lambda basics: a function that runs when called',
  chapters: [{ slug: 'who-calls-the-function', title: 'Who calls the function', load: () => import('./chapters/01-who-calls-the-function') }],
});
