import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.data-vault-intro',
  title: 'Data Vault in one page',
  assumes: 'a SQL data warehouse',
  chapters: [{ slug: 'hubs-links-satellites', title: 'Hubs, links and satellites', load: () => import('./chapters/01-hubs-links-satellites') }],
});
