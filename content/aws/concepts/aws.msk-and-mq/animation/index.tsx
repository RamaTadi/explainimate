import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'aws.msk-and-mq',
  title: "MSK and Amazon MQ",
  assumes: "Kinesis shards and checkpoints; Kafka topics, partitions and offsets",
  chapters: [{ slug: 'same-log-two-flavours', title: "Same log, two flavours", load: () => import('./chapters/01-same-log-two-flavours') }],
});
