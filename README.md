# social-media-posting-schedule

Posts, design files and posting times for Arcbyte Chronicle (Facebook, Instagram and X).

## Posting times (India time, every day)

| Slot | Preparation starts | Posts at about |
|---|---|---|
| Morning | 8:15 AM | 9:30 AM |
| Afternoon | 12:15 PM | 1:30 PM |
| Evening | 6:15 PM | 7:30 PM |

Each story goes out as a photo post on Facebook, Instagram and X together. Wednesday, Friday and Sunday evenings also get one short video. See [PLAYBOOK.md](PLAYBOOK.md) for the rules and steps. If the posting chat is ever lost, see [RECOVERY.md](RECOVERY.md). A backup check runs at 8:37 AM, 12:37 PM and 6:37 PM. The schedule itself runs in Claude, not from this repository.

## Folders

- `posts/<date>-<slot>/`: image, video, photo and captions for each post
- `tools/`: `card.html` and `styles.html` (designs), `render.js` (makes the image and the video) and `music/` (licensed tracks)

To make a post's image, with Node, Playwright and ffmpeg installed:

```bash
node tools/render.js posts/2026-12-28-night
```

Add `--video` to make the video too. Text and photo come from `post.json` in that folder.

## Credits

- Photo, 28 December night: Geekerwan, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), cropped and edited, via Wikimedia Commons
- Fonts: Saira, Mona Sans and Anybody, SIL Open Font License 1.1 (licences in `tools/fonts/`)
- Music: CC BY 4.0 tracks listed in `tools/music/CREDITS.md`
- Background removal: IS-Net model (Apache-2.0) through the rembg project (MIT), downloaded when first used
