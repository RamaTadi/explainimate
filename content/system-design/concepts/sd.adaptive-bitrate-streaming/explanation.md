Streaming one big video file at one quality fails both ways: on a slow phone network a high-quality file arrives slower than it plays, so the video freezes to **buffer** (wait for data); on fast home internet a low-quality file looks blurry for no reason. **Adaptive bitrate streaming** lets each viewer's player choose the quality, and change it every few seconds.

**Step 1: prepare the video once.** After upload, a processing job **transcodes** the video (re-encodes it) into several versions, from sharp and large to blurry and small. The **bitrate** is how many bits per second a version needs; the set of versions is the **bitrate ladder**:

```text
1080p  4.5 Mbps     720p  2.5 Mbps     480p  1.2 Mbps     240p  0.5 Mbps   (illustrative)
```

Every version is cut into short **segments**, a few seconds each, aligned at the same moments. Segments go to object storage and are served through a CDN, so they come from a server near the viewer. A small text file, the **manifest**, lists the versions and the address of every segment.

**Step 2: the player decides, segment by segment.** The player reads the manifest, then downloads segment 1, segment 2, and so on. After each download it knows how fast that download went. For the next segment it picks the highest version whose bitrate fits under that measured speed, with a safety margin:

```text
measured 6 Mbps  -> next segment at 1080p
measured 2 Mbps  -> next segment at 480p
```

Because every version is cut at the same moments, switching at a segment boundary is seamless: the picture gets sharper or softer, but it never jumps.

**The buffer buys time.** The player keeps several seconds of video downloaded ahead of what is on screen. When the network suddenly slows, the segment already being fetched arrives late and the buffer shrinks, but the screen keeps playing from it. Seeing the slower speed, the player drops to a smaller version for the next segment, the buffer refills, and the video never freezes. When speed returns, it climbs back up.

**Why this design scales.** The server does nothing clever: it just serves files. Every decision is made by each player for its own network, and static segment files are ideal for CDN caching.

> Transcode each video into a ladder of qualities, cut every version into short aligned segments listed in a manifest, and serve them from a CDN. The player measures each download and picks the best quality the network sustains for the next segment, using its buffer to switch down before playback stalls.
