import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.avro',
  title: 'Avro',
  assumes: 'Python 3 with the fastavro library',
  chapters: [{ slug: 'schema-header-row-records', title: 'Schema header, row records', load: () => import('./chapters/01-schema-header-row-records') }],
});
