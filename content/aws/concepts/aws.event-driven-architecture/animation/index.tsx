import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.event-driven-architecture',
  title: "Event-driven design with SQS, SNS, EventBridge and Lambda",
  assumes: "SQS, SNS, EventBridge and Lambda basics",
  chapters: [{ slug: 'one-event-many-reactions', title: "One event, many reactions", load: () => import('./chapters/01-one-event-many-reactions') }],
});
