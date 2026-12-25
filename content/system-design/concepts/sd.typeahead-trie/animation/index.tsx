import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.typeahead-trie',
  title: 'Autocomplete and tries',
  assumes: 'A search box with autocomplete, illustrative query counts',
  chapters: [{ slug: 'walk-the-prefix', title: 'Walk the prefix', load: () => import('./chapters/01-walk-the-prefix') }],
});
