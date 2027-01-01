# How each post is made

## What goes out (India time)

| When | What | Where |
|---|---|---|
| Every day, about 9:30 AM, 1:30 PM and 7:30 PM | One news story as a motion graphics video with voice-over and its own music, 30-45 seconds, upright | Reel on Facebook and Instagram, Short on YouTube |
| Wednesday 7:30 PM | That video is the AI explainer | Same |
| Friday 7:30 PM | That video is the biggest story of the week | Same |
| Sunday 7:30 PM | That video is the Top 5 news of the week | Same |

The video replaces the photo post (owner's request, 31 December 2026). One post per platform each time, never both.

Always make the photo card first and queue it in Buffer as the backup on Facebook and Instagram, then make the video. When the video is ready, create the three video posts, check they are queued, and only then delete the photo posts. If the video is not ready 20 minutes before the posting time, let the photo posts go out.

### New rules from the owner (1 January 2027)

- YouTube replaces X, at the same times. YouTube posts need a title (up to 100 characters) and `categoryId` 20 (gaming) or 28 (tech and AI). YouTube takes video only, so the photo backup covers Facebook and Instagram.
- Buffer's free plan refuses automatic YouTube posts (checked 1 January 2027): it only allows a phone reminder (`schedulingType` notification), which the owner must choose. Facebook and Instagram post by themselves.
- Stories must be viral: a famous person, game or company, and something people argue about or send to friends. The owner turned down a game mod story and a memory price story.
- Graphics must not look generic. Show real, freely licensed photos or footage of the actual people and products, with the evidence on screen: exact quotes, who said them, where and when.
- 30-45 seconds long.
- A different track for every video, chosen to match the story, with scene changes on the beat. This replaces the single default track.

- How to make one in this style: copy `kit.js`, `kit.css`, `scene.html` and `score.json` from `posts/2027-01-01-afternoon-robot-video/`. Each scene has `data-a` and `data-b` (start and end), words have the second they appear, photos have a start and end position. Set scene changes on whole beats, and give `score.json` the same times. `tools/score.py <folder>` then composes an original track, `music.wav`, with its drops on the scene changes. Mix with `MUSIC_LEVEL=-22 FADE_IN=0.03 MUSIC_RANGE=9 tools/mix.sh <folder> <folder>/music.wav 0`. Change the tempo, chords and seed each time.
- Wikimedia refuses many full-size downloads. Ask for the standard 1920px or 1280px copy on upload.wikimedia.org (`/thumb/.../1920px-name.jpg`), one every 20 seconds or more.

### Video look (owner's request, 30 December 2026)

Every video is a motion graphics piece built from the story itself: "motion graphics animation, realistic, smooth, modern, premium". Not a cartoon, and not a still card with moving text.

- Write the story as 4-6 short scenes first. Each scene shows its own fact moving: numbers count up, charts and maps draw themselves, real cut-out photos move with depth, diagrams show how a thing works.
- The video must explain the content clearly, so someone new to the topic understands it by the end.
- Make people want to tap: the first 2 seconds show the most surprising true fact with strong movement, and the cover image is designed on its own to stand out. No false or exaggerated claims.
- Scenes flow into each other with smooth, eased movement. Use realistic light, shadow and depth.
- Only show facts from the checked sources. Never draw a made-up number, chart or screen.
- Text must be readable with the sound off. Captions stay normal sentences without section labels.
- Photorealistic and premium (owner's request, 31 December 2026): real photos where a free one exists, brushed metal, glass and glossy floors lit by the photographed studio light `studio.hdr` (Poly Haven, CC0), dark rich backgrounds, a little film grain. Say on screen when something is a 3D illustration.
- Very smooth: one camera that never stops, and one scene turning into the next. No hard cuts, wipes or flashes. Still quick: a new idea every 2-3 seconds, with words appearing as the voice says them.
- How to make one: copy `scene.html` and `studio.hdr` from `posts/2026-12-31-evening-video/` into the new folder and write new scenes in it (real 3D objects, light and shadow with three.js). Test with `node tools/motion.js <folder> --frames 0,2,4`, look at them with `tools/sheet.py`, then run `node tools/motion.js <folder> --fps 60` for `reel.mp4` and `cover.jpg` (about 5 minutes). Videos are not saved in this repository, so run it again if the file is missing.
- Every video has a voice-over that says what is on the screen at that moment (owner's request, 30 December). Write the lines in `voice.json`, run `tools/voice.sh <folder>` before `motion.js` (it slows scenes to fit the voice), then `tools/mix.sh <folder>` for `reel-voice.mp4`. Use that file on Facebook, Instagram and YouTube, with the music credit, and say in the caption that the voice is AI-generated. Never copy a real person's voice.
- Background music under the voice is smooth, calm and low, so it never disturbs the voice (owner's request, 30 December). `tools/mix.sh` does this by default.
- Free tools only. Check frames from every scene and every change between scenes, then show the owner the video before it posts.

## Rules

- Photos: real, related, CC0 or CC BY only (not BY-SA), with credit. No photos from news sites. No cartoon look.
- Facts: read the full source article. Breaking claims need a second outlet or an official statement. No rumours as fact.
- Image alt text ends "with the headline: <headline>."
- Free tools and the existing subscriptions only. Never buy credits, upgrades, music, photos or adverts. If something needs payment, use a free alternative.
- Never repeat a story or post the same thing twice.

## Caption style

Write captions as normal, flowing text, the way a person would tell a friend the news. Two or three short paragraphs. The owner asked for this on 28 December 2026.

- Keep all the details (what happened, what changes, who supports it, why it matters) but work them into the paragraphs.
- No section labels or question headings such as "What happened?", "What changes?", "Who backs it?", "Why it matters" or "Why you should care". This applies to images and videos too.
- No bullet lists in ordinary news captions.
- End with one natural question if it fits, then hashtags, sources and credits.

Example:

> The US is about to stop Nvidia from selling its most advanced AI chips to China. President Trump says he won't sign the bill, but he won't block it either, so it is due to become law on January 1.
>
> Nvidia's top Blackwell chips would be off limits, while older ones like the H200 could still be sold with a licence. The House passed it 331-0, and China has already promised "resolute countermeasures".
>
> Do you think this will slow China down, or push it to build its own chips faster?

## Look and creative prompt

The owner wants very modern, realistic, eye-catching posts that differ each time, never generic (28 December 2026). `tools/render.js` picks a random look not used in the last three posts, in a random colour:

| Style | Look |
|---|---|
| behind | Bright colour, giant words behind the cut-out person or product |
| cinema | The photo's own background, dark and tinted, with giant white words |
| crop | Black and white subject on strong colour, type running off the edges |
| sticker | Cut-out with a white outline and tilted labels |
| quiet | The photo fills the frame, with one big sentence |
| classic | The original look |

What the research says (checked December 2026):

- Instagram weighs watch time, likes and sends per person reached. Sends matter most for reaching new people, so ask "who would someone send this to?"
- Photos with faces got 38% more likes in a study of 1.1 million Instagram photos.
- Multi-slide posts get the most engagement on Instagram, and Reels reach the most people.
- On X, replies and time spent count. Photo and text posts do slightly better than video and much better than links.
- Short text beats a paragraph on the image. One word or phrase should carry it.

Use this prompt when planning each post:

> You are the art director of Arcbyte Chronicle, a modern gaming, AI and tech news page. Make one post that stops a person mid-scroll and that they would send to a friend.
> 1. Photo first. Find a sharp, real, licensed photo with one clear subject: the face of the person in the story, or the product itself, large and with space around it. Never use server racks, circuit boards, logos on walls or office stock scenes. If there is no strong photo, pick another story.
> 2. Boil the news down to one or two giant words that are true and make sense alone, such as "CHIP BAN" or "$70". Each line has up to 9 characters. The words must not read as a false label on the person shown.
> 3. Write one sentence of 7 to 12 words that explains the giant words, with the key phrase between stars.
> 4. Put no other text on the image. The details go in the caption.
> 5. Look at the result at phone size. The face must be clear, the giant words readable even where the subject overlaps them, and the cut-out edges clean. If not, change the photo, words or `style` and render again.

What the owner has asked for so far:

- Pick stories people are really sharing. Look for reported views, shares or wide coverage, and tell the owner that evidence in the preview (30 December).
- Put the name people recognise in giant letters, such as the film, game or company, with one real object under it and the full headline below (30 December, "Demon Slayer").
- They turned down the crop look with a white text box (29 December) and picked the yellow sticker look.
- Never use characters, artwork, logos or music from a film, game or anime. Use our own lettering and freely licensed photos.
- Photo posts cannot carry music. Only Instagram Reels can, from Instagram's own library.

If the owner has not liked a look, set another `style`. `post.json` fields: `tag`, `headline`, `big` (one or two short lines), `labels` (two or three short lines for the sticker look), `photo`, `credit`, `lift` (moves a product up by that many pixels), `text` (second sentence for videos), plus `cardText` and `text2` for classic. The tool cuts out the subject itself, free, and falls back to the quiet look if that fails.

Do not change a real person's face, body or expression, and do not place them in a real place or with people they were not with.

Every week, compare results by style and tell the owner which looks bring the most views, shares and follows.

## Steps

1. Make `posts/<date>-<morning|afternoon|evening>/` with `photo.jpg` and `post.json` (copy the one in `posts/2026-12-28-night/`). Put highlighted headline words between stars. For a video with several slides, use `"slides": [...]`, each with tag, headline, photo, credit, text and optional text2 and seconds.
2. Run `node tools/render.js <folder>`, adding `--video` for the video days. It shrinks text to fit and stops with an error if anything would overlap. Look at the result.
3. Files: `card.jpg` for photo posts, `reel.mp4` (silent) for Instagram with a song from Instagram's library, `reel-music.mp4` for Facebook and YouTube. Credit the music with the line in `tools/music/CREDITS.md`.
4. Upload to Buffer, show the preview, then schedule the posts in Buffer for the posting time, at least 1 hour after the preview. Buffer then sends them even if Claude is not running.
   The owner reviews each post (asked on 28 December 2026: "Next time onwards I'll review. Just before posting, just let me know."). As well as the preview, send a push notification 15 minutes before posting with the full caption, the image and the exact time, and ask them to reply Publish, Stop or with a change. If they do not reply, the post still goes out on time (confirmed by the owner on 28 December 2026).
   Once each post is live, about 5 minutes after its time, send a push notification saying which platforms it is live on (or what failed), with the links in chat (asked by the owner on 31 December 2026).
5. If the owner says stop or asks for a change, delete the waiting Buffer posts first.
   Keep `status.txt` in the post's folder up to date and push it each time: `preparing`, `waiting`, `changing`, `stopped` or `posted`. The safety run reads it, so it never posts something the owner stopped.
6. After the posting time, confirm all of them show as sent. Save captions and links in the folder.

## If something goes wrong

| Problem | Do this |
|---|---|
| Wikimedia limits searches | Use web search limited to commons.wikimedia.org, and check the licence on the file's own page |
| Photo site refuses the download | Give Buffer the photo's web address, or choose another licensed photo |
| No suitable photo for the story | Choose the next biggest story |
| Text does not fit | Shorten it, or set another `style` in `post.json`, and run again. |
| Video fails | Send the photo post on time, fix the video after |
| Song not available | Try another library song, or use `reel-music.mp4` |
| One platform fails | Read the error, fix it and retry that platform only. Never resend one still sending |
| Folder or tools missing | Clone this repository again |
