import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.payment-ledger-and-reconciliation',
  title: "Payments: ledgers and reconciliation",
  assumes: "a payment service backed by a SQL database",
  chapters: [{ slug: 'double-entry', title: 'Every cent from somewhere', load: () => import('./chapters/01-double-entry') }],
});
