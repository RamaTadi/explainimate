'use client';
import { Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   browser and app server ink · database info · object storage (bucket, objects) accent
 *   file bytes in flight warning · small references (keys, URLs) in flight success · problems danger
 * Keys and file names are illustrative.
 */

const USER: Point = [100, 300];
const APP: Point = [330, 300];
const DB: Point = [600, 300];
const B = { x: 560, y: 440, w: 410, h: 280 };
const OBJ_Y = [545, 612, 679];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const naive = s <= 1;
  const bucket = s >= 2 && s <= 6;
  const cat = s === 6 ? 'photos/u42/cat-v2.jpg' : 'photos/u42/cat.jpg';

  return (
    <>
      <SceneTitle sub="files in a bucket, the database keeps only the key">Object storage</SceneTitle>

      <NetNode kind="user" x={USER[0]} y={USER[1]} size={80} label="browser" tone="ink" show={s <= 6} />
      <NetNode kind="server" x={APP[0]} y={APP[1]} size={80} label="app server" tone="ink" show={s <= 6} />
      <NetNode kind="db" x={DB[0]} y={DB[1]} size={naive && s === 1 ? 130 : 80} label="database" tone={s === 1 ? 'danger' : 'info'} show={s <= 6} />

      {/* steps 0-1: bytes inside the database */}
      {s === 0 && <Travel key="up0" path={[[USER[0] + 45, USER[1]], [APP[0] - 45, APP[1]]]} label="photo bytes" tone="warning" delay={0.3} duration={1} absorb />}
      {s === 0 && <Travel key="db0" path={[[APP[0] + 45, APP[1]], [DB[0] - 45, DB[1]]]} label="photo bytes" tone="warning" delay={1.4} duration={1} absorb />}
      <Box x={600} y={470} w={440} h={70} label="users row: photo = <the whole file>" labelSize="sm" tone="info" fill="soft" show={naive} delay={s === 0 ? 2.4 : 0} />
      {s === 1 && <Travel key="dl1" path={[[DB[0] - 45, DB[1] + 20], [APP[0] + 45, APP[1] + 20], [USER[0] + 45, USER[1] + 20]]} label="every view" tone="warning" delay={0.3} duration={1.6} absorb />}
      <Box x={500} y={610} w={800} h={100} label="database grows huge, backups get slow" sub="every view streams the file through app and database" labelSize="sm" tone="danger" fill="soft" show={s === 1} delay={1.2} />

      {/* steps 2-6: object storage */}
      <Swimlane x={B.x} y={B.y} w={B.w} h={B.h} title="bucket: user-photos" tone="accent" active={s === 2 || s === 4 || s === 6} show={bucket} />
      {[cat, 'photos/u7/beach.png', 'videos/u42/talk.mp4'].map((k, i) => (
        <Box key={k} x={B.x + B.w / 2} y={OBJ_Y[i]!} w={370} h={52} label={k} mono labelSize="xs" tone="accent" fill={i === 0 && (s === 3 || s === 6) ? 'soft' : 'surface'} glow={i === 0 && (s === 3 || s === 6)} show={bucket && (i > 0 || s >= 3)} delay={i === 0 && (s === 3 || s === 6) ? 1.3 : 0.3 + i * 0.15} />
      ))}
      <Label x={300} y={560} size="sm" tone="muted" show={s === 2} delay={0.8} wrap={430}>
        object = key (a path-like name) + the bytes + metadata such as type and size
      </Label>

      {s === 3 && <Travel key="put" path={[[APP[0], APP[1] + 45], [APP[0], OBJ_Y[0]!], [B.x + 5, OBJ_Y[0]!]]} label="PUT bytes" tone="warning" delay={0.3} duration={1.1} absorb />}
      {(s === 3 || s === 6) && <Travel key={`key${s}`} path={[[APP[0] + 45, APP[1] - 20], [DB[0] - 45, DB[1] - 20]]} label="save key" tone="success" delay={1.8} duration={0.9} absorb />}
      <Box x={790} y={220} w={360} h={70} label={`photo_key = ${s === 6 ? '…cat-v2.jpg' : '…cat.jpg'}`} mono labelSize="xs" tone="info" fill="soft" show={s >= 3 && s <= 6} delay={s === 3 || s === 6 ? 2.6 : 0} />
      <Label x={790} y={280} size="xs" tone="info" show={s >= 3 && s <= 6} delay={s === 3 ? 2.8 : 0}>
        the database row stays tiny
      </Label>

      {s === 4 && <Travel key="row" path={[[DB[0] - 45, DB[1] + 20], [APP[0] + 45, APP[1] + 20], [USER[0] + 45, USER[1] + 20]]} label="URL" tone="success" delay={0.3} duration={1.3} absorb />}
      {s === 4 && <Travel key="get" path={[[B.x + 5, OBJ_Y[0]!], [USER[0], OBJ_Y[0]!], [USER[0], USER[1] + 45]]} label="photo bytes" tone="warning" delay={1.9} duration={1.3} absorb />}
      <Label x={250} y={650} size="sm" tone="muted" show={s === 4} delay={2.6} wrap={360}>
        the bytes skip the app and the database
      </Label>

      <Box x={300} y={560} w={420} h={64} label="the user crops the photo" labelSize="sm" tone="warning" fill="soft" show={s === 5} />
      {s === 6 && <Travel key="put6" path={[[APP[0], APP[1] + 45], [APP[0], OBJ_Y[0]!], [B.x + 5, OBJ_Y[0]!]]} label="PUT new file" tone="warning" delay={0.3} duration={1.1} absorb />}
      <Label x={270} y={650} size="sm" tone="muted" show={s === 6} delay={2.8} wrap={380}>
        objects are replaced whole, never edited in place
      </Label>

      {/* step 7: the trade */}
      <Table
        x={80}
        y={190}
        columns={['object storage gives', 'but']}
        colW={[440, 400]}
        rowH={62}
        rows={[
          ['huge capacity, cheap', 'no queries inside files'],
          ['several copies kept for you', 'whole-object writes only'],
          ['direct downloads by URL', 'find files via the database'],
        ]}
        show={s === 7}
      />

      <Label x={500} y={400} size="md" wrap={820} show={s === 8} delay={0.2}>
        Store files as objects in object storage, addressed by key, and keep only the key or URL in the database. Clients download the bytes straight from storage.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Bytes in buckets',
  steps: [
    { caption: 'A user uploads a photo. The simple idea: put the file\'s bytes into a database column, stored as a **blob** (binary large object: raw bytes the database does not understand).', duration: 10500 },
    { caption: 'With millions of photos the database grows enormous and backups crawl. Worse, every time someone views a photo, the whole file streams through the database and the app server, using up the resources real queries need.', duration: 12500 },
    { caption: '**Object storage** is a separate service built for files. It keeps **objects** inside **buckets** (named containers). Each object has a **key**, a path-like name, plus its bytes and **metadata** such as type and size.', duration: 12500 },
    { caption: 'Upload: the app sends the bytes to the bucket under a key, then saves **only the key** in the database row. The row stays tiny.', duration: 10500 },
    { caption: 'View: the app reads the small row and hands the browser a **URL** (web address) for the object. The browser downloads the bytes **straight from storage**: they never pass through the app or the database.', duration: 12000 },
    {
      caption: 'Now the user crops the photo.',
      duration: 6500,
      checkpoint: {
        prompt: 'The user crops the photo. How does the app change the stored object?',
        options: ['Edit just the changed bytes in place', 'Upload a whole new object and update the key', 'Update the blob column in the database'],
        answer: 1,
        explanation: 'Objects are written whole. The app uploads the new file and points the database row at its key.',
      },
    },
    { caption: 'Objects are **written whole**, not edited in place. The app uploads the cropped file as a new object and updates the key in the row. The old one can be deleted or kept as history.', duration: 11000 },
    { caption: 'The trade: object storage gives huge, cheap capacity with several copies kept for you, and direct downloads. But you cannot query inside files, writes replace whole objects, and you find files through your database.', duration: 12500 },
    { caption: 'Interview answer: store images and videos as objects in object storage, addressed by a key, and keep only that key or URL in the database. Clients download the bytes straight from storage.', duration: 11000 },
  ],
  Scene,
});
