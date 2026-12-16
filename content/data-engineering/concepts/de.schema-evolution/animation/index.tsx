import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.schema-evolution',
  title: 'Schema evolution and compatibility',
  assumes: 'Avro schema resolution (Python 3 with the fastavro library)',
  chapters: [{ slug: 'a-field-is-added', title: 'A field is added mid-stream', load: () => import('./chapters/01-a-field-is-added') }],
});
