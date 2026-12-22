"use client";
import {
  Cells,
  Dim,
  Label,
  Pointer,
  SceneTitle,
  Swimlane,
  Table,
  Travel,
  cellX,
  defineChapter,
  useLessonClock,
  type Tone,
} from "@/lesson";

/*
 * Role tones, kept for the whole lesson:
 *   posts ink · page 1 (already seen) info · page 2 by offset accent · page 2 by cursor success
 *   a repeated post danger · the new post in flight warning · the cursor bookmark success
 * Post ids are illustrative; the feed is newest first.
 */

const CELL = 64;
const GAP = 6;
const CX = 190;
const OFF_Y = 270;
const CUR_Y = 565;

const BEFORE = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
const AFTER = [11, ...BEFORE];

type HL = Readonly<Record<number, Tone>>;
const OFF_HL: Record<number, HL> = {
  0: {},
  1: { 0: "info", 1: "info", 2: "info" },
  2: { 1: "info", 2: "info", 3: "info" },
  3: { 1: "info", 2: "info", 3: "danger", 4: "accent", 5: "accent" },
};
const CUR_HL: Record<number, HL> = {
  5: { 0: "info", 1: "info", 2: "info" },
  6: { 1: "info", 2: "info", 3: "info" },
  7: {
    1: "info",
    2: "info",
    3: "info",
    4: "success",
    5: "success",
    6: "success",
  },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 7;
  const offFeed = s >= 2 ? AFTER : BEFORE;
  const curFeed = s >= 6 ? AFTER : BEFORE;
  const offReq = c.pick<string>({
    0: "GET /posts  (every post?)",
    1: "GET /posts?limit=3&offset=0",
    3: "GET /posts?limit=3&offset=3",
  });
  const curReq = c.pick<string>({
    5: "GET /posts?limit=3   -> next_cursor = 8",
    7: "GET /posts?limit=3&after=8",
  });
  const bookmarkIdx = s >= 6 ? 3 : 2;

  return (
    <>
      <SceneTitle sub="count positions, or continue from a bookmark">
        Offset vs cursor
      </SceneTitle>

      {/* offset lane */}
      <Swimlane
        x={40}
        y={140}
        w={920}
        h={270}
        title="offset: skip N positions"
        tone="accent"
        active={s >= 1 && s <= 4}
        dim={s >= 5 && s <= 7}
        show={lanes}
      />
      <Dim when={s >= 5 && s <= 7}>
        <Cells
          values={offFeed}
          keys={offFeed}
          x={CX}
          y={OFF_Y}
          cell={CELL}
          gap={GAP}
          highlight={c.pick(OFF_HL)}
          show={lanes}
        />
        {s === 2 && (
          <Travel
            key="new-off"
            path={[
              [cellX(CX, 0, CELL, GAP), 170],
              [cellX(CX, 0, CELL, GAP), OFF_Y - 40],
            ]}
            label="new post 11"
            size="xs"
            tone="warning"
            absorb
            delay={0.2}
            duration={0.9}
          />
        )}
        <Label
          x={70}
          y={375}
          size="sm"
          mono
          anchor="start"
          tone="ink"
          show={lanes}
        >
          {offReq}
        </Label>
        <Label
          x={cellX(CX, 3, CELL, GAP)}
          y={208}
          size="xs"
          tone="danger"
          show={s >= 3 && s <= 4}
          delay={0.8}
        >
          8 again
        </Label>
        <Label
          x={940}
          y={375}
          size="xs"
          anchor="end"
          tone="muted"
          show={s === 4}
          delay={0.6}
        >
          and OFFSET 100000 walks past 100000 rows
        </Label>
      </Dim>

      {/* cursor lane */}
      <Swimlane
        x={40}
        y={435}
        w={920}
        h={275}
        title="cursor: continue after the bookmark"
        tone="success"
        active={s >= 5}
        show={lanes && s >= 5}
      />
      <Cells
        values={curFeed}
        keys={curFeed}
        x={CX}
        y={CUR_Y}
        cell={CELL}
        gap={GAP}
        indices={false}
        highlight={c.pick(CUR_HL)}
        show={lanes && s >= 5}
      />
      {s === 6 && (
        <Travel
          key="new-cur"
          path={[
            [cellX(CX, 0, CELL, GAP), 470],
            [cellX(CX, 0, CELL, GAP), CUR_Y - 40],
          ]}
          label="new post 11"
          size="xs"
          tone="warning"
          absorb
          delay={0.2}
          duration={0.9}
        />
      )}
      <Pointer
        x={cellX(CX, bookmarkIdx, CELL, GAP)}
        y={CUR_Y + CELL / 2 + 6}
        dir="up"
        length={24}
        label="after=8"
        tone="success"
        show={lanes && s >= 5}
        delay={s === 5 ? 1 : 0}
      />
      <Label
        x={70}
        y={690}
        size="sm"
        mono
        anchor="start"
        tone="ink"
        show={lanes && s >= 5}
      >
        {curReq}
      </Label>
      <Label
        x={940}
        y={690}
        size="xs"
        anchor="end"
        tone="success"
        show={s === 7}
        delay={0.8}
      >
        WHERE id &lt; 8: no repeat, no gap
      </Label>

      {/* step 8: trade-offs */}
      <Table
        x={50}
        y={180}
        columns={["", "offset", "cursor"]}
        colW={[230, 330, 360]}
        rowH={70}
        rows={[
          ["request", "?offset=3", "?after=8"],
          ["new items", "repeats or gaps", "unaffected"],
          ["deep pages", "slow", "fast with an index"],
          ["jump to page 50", "yes", "no, page by page"],
          ["good for", "small, numbered lists", "feeds, infinite scroll"],
        ]}
        highlightRows={{ 1: "accent" }}
        show={s === 8}
      />
      <Label x={500} y={420} size="md" wrap={820} show={s === 9} delay={0.2}>
        Offset counts positions, which move when data changes. A cursor
        remembers the last item seen, which does not.
      </Label>
    </>
  );
}

export default defineChapter({
  title: "Offset vs cursor",
  steps: [
    {
      caption:
        "A newest-first feed of posts. A real one may hold millions, far too many for one response. So the API returns a **page** at a time: that is **pagination**.",
      duration: 10000,
    },
    {
      caption:
        "**Offset pagination** counts positions: `limit=3&offset=0` means skip none, take three. You get posts 10, 9 and 8, the first page.",
      duration: 10000,
    },
    {
      caption:
        "While you read, someone publishes **post 11**. It goes to the top of the feed, and every other post shifts one position to the right.",
      duration: 10000,
    },
    {
      caption:
        "You ask for page 2: `offset=3`. Skipping three positions now skips 11, 10 and 9, so the page is 8, 7, 6. **Post 8 appears twice.** A deleted post would make you skip one instead.",
      duration: 13000,
      checkpoint: {
        prompt:
          "You saw posts 10, 9, 8. Post 11 was then added at the top. Which posts does offset=3, limit=3 return?",
        options: ["7, 6, 5", "8, 7, 6", "11, 10, 9"],
        answer: 1,
        explanation:
          "The new post shifted everything one place. Skipping three positions skips 11, 10 and 9, so the page starts at 8, which you already saw.",
      },
    },
    {
      caption:
        "Offsets have a second cost: the database still has to walk past every skipped row, so very deep pages get slow.",
      duration: 9000,
    },
    {
      caption:
        "**Cursor pagination** returns, with each page, a **cursor**: a bookmark naming the last item you saw. Page 1 is 10, 9, 8, with `next_cursor = 8`.",
      duration: 10500,
    },
    {
      caption:
        "Post 11 is published again. Everything shifts, but the bookmark is attached to **post 8**, not to a position, so it does not move.",
      duration: 10000,
    },
    {
      caption:
        "Page 2 asks for posts after the bookmark: `WHERE id < 8`. You get 7, 6, 5, with no repeat and no gap. With an index on `id` the database jumps straight there, however deep.",
      duration: 12500,
    },
    {
      caption:
        "The trade-off: offset is simple and lets you jump to page 50, but breaks on changing data and slows down when deep. Cursor is stable and fast, but only moves page by page.",
      duration: 12000,
    },
    {
      caption:
        "The interview answer: paginate to return big lists in small pages. Offset skips N positions, so inserts cause repeats or gaps and deep pages are slow. A cursor continues after the last item seen, so it stays correct and fast.",
      duration: 12000,
    },
  ],
  Scene,
});
