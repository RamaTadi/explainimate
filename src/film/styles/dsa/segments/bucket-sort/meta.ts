import type { SegmentMeta } from '../../segment';

export const meta: SegmentMeta = {
  id: 'bucket-sort',
  title: 'Bucket sort',
  tagline: 'sorting without comparing',
  chapterLabel: 'Bucket sort',
  duration: 184,
  notes: [
    {
      at: 0,
      title: 'Only five possible answers',
      body: [
        'Reviews in an app store come with 1 to 5 stars. Sorting a pile of reviews by stars is easy: put out five bowls and drop each review into the bowl with its number.',
        'You never ask "is this one bigger than that one?". The value itself tells you where it goes. (The code makes 6 bowls so that the numbers match; bowl 0 stays empty.)',
      ],
      realWorld: 'The little bars next to a product, showing how many people gave 5, 4, 3, 2 and 1 stars, are exactly these bowls, counted.',
    },
    {
      at: 24,
      title: 'Empty the bowls in order',
      body: [
        'Now empty bowl 1, then bowl 2 and so on. Everything comes out sorted.',
        'With only a few possible values it is enough to count how many there are of each. That special case is called counting sort.',
      ],
    },
    {
      at: 42,
      title: 'Buckets for a range of values',
      body: [
        'Ages can be any number, so one bowl per value would be too many. Instead each bucket takes a range: 0 to 9, 10 to 19 and so on.',
        'A small sum finds the bucket: age // 10 divides by 10 and drops the rest. 29 // 10 is 2, so 29 goes to bucket 2.',
      ],
    },
    {
      at: 68,
      title: 'Sort inside, then join',
      body: [
        'Inside a bucket the order is still mixed, so each bucket is sorted by itself. That is quick, because each one holds only a few items.',
        'Bucket 0 holds only smaller ages than bucket 1, and so on. So the sorted buckets can simply be put one after the other.',
      ],
      realWorld: 'Post offices work this way: first by region, then by town, then by street. Each sorting step is small.',
    },
    {
      at: 92,
      title: 'It depends on the spread',
      body: [
        'Bucket sort shines when the values are spread evenly. With 48 items in 8 buckets, each has only 6 to sort.',
        'If all items land in the same bucket, nothing was gained. With a simple sort inside, one bucket of k items costs about k × k steps: 8 × 36 = 288 against 48 × 48 = 2,304.',
      ],
    },
    {
      at: 126,
      title: 'The mountain in your photo editor',
      body: [
        'Take every dot of a photo and drop it into a bucket for its brightness, from dark to light. The heights of the piles show at a glance whether a photo is too dark or too bright. This picture is called a histogram.',
      ],
      realWorld: 'Many cameras and photo apps can show this little mountain. The "auto" button uses it to decide how to brighten a picture.',
    },
    {
      at: 152,
      title: 'Buckets help you find things too',
      body: [
        'Buckets are useful even without a full sort. If the products of a shop are kept in price buckets, choosing "20 to 29" means opening a single bucket and ignoring the rest.',
      ],
      realWorld: 'Filters such as "under 10", "4 stars and up" or "this week" often work with groups that were made in advance.',
    },
    {
      at: 168,
      title: 'When to use it',
      body: [
        'With n items spread evenly over k buckets, the time is about O(n + k): one step per item and one per bucket. That beats any sort that compares items. In the worst case, with everything in one bucket, it falls back to O(n²).',
        'Now our lists are in order. What is that good for? Finding things amazingly fast, with binary search.',
      ],
    },
  ],
};
