# social-media-posting-schedule

Posts, design files and posting times for Arcbyte Chronicle (Facebook, Instagram and X).

## Posting times (India time, every day)

| Slot | Preparation starts | Posts at about |
|---|---|---|
| Morning | 8:15 AM | 9:30 AM |
| Afternoon | 12:15 PM | 1:30 PM |
| Evening | 6:15 PM | 7:30 PM |

Each story goes out as a photo post on Facebook, Instagram and X together, not as a reel (owner's choice, 28 December). A backup check runs at 8:37 AM, 12:37 PM and 6:37 PM. The schedule itself runs in Claude, not from this repository.

## Folders

- `posts/<date>-<slot>/`: image, video, photo and captions for each post
- `tools/`: `card.html` (design) and `render.js` (makes the image and the video)

To rebuild the 28 December night post, with Node, Playwright and ffmpeg installed:

```bash
node tools/render.js
```

Add a folder path after the command to save somewhere else. For a new post, change the headline and photo in `tools/card.html` and the text in `tools/render.js`.

## Credits

- Photo, 28 December night: Geekerwan, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), cropped and edited, via Wikimedia Commons
- Fonts: Saira, SIL Open Font License 1.1 (`tools/fonts/LICENSE-OFL.txt`)
