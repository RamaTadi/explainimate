import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.git-fetch-pull-and-stash',
  title: 'git fetch, pull, stash and cherry-pick',
  assumes: 'Git on the command line, a clone of a shared repository',
  chapters: [{ slug: 'bring-in-and-shelve', title: 'Bring work in, shelve your own', load: () => import('./chapters/01-bring-in-and-shelve') }],
});
