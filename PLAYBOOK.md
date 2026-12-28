# How each post is made

## What goes out (India time)

| When | What | Where |
|---|---|---|
| Every day, about 9:30 AM, 1:30 PM and 7:30 PM | One news story as a photo post | Facebook, Instagram, X |
| Wednesday 7:30 PM, extra | Short video: AI explainer | Reel on Facebook and Instagram, video on X |
| Friday 7:30 PM, extra | Short video: biggest story of the week | Same |
| Sunday 7:30 PM, extra | Short video: Top 5 news of the week | Same |

The videos are extra. The evening photo post still goes out on those days. No other reels.

## Rules

- Photos: real, related, CC0 or CC BY only (not BY-SA), with credit. No photos from news sites. No cartoon look.
- Facts: read the full source article. Breaking claims need a second outlet or an official statement. No rumours as fact.
- X captions: under 280 characters, no links.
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

The owner asked on 28 December 2026 for a different, very modern, realistic and attractive look each time, not one repeated or generic format, with the original kept in the mix. `tools/render.js` picks a random style not used in the last three posts, in a random colour: classic (the original), poster, frame, split, panel or number. "number" is only used when `post.json` has a `stat`: add one only when a figure is the story and makes sense next to the headline, such as "$70".

Use this prompt when planning each post:

> You are the art director of Arcbyte Chronicle, a modern gaming, AI and tech news page. Make one post that stops a person mid-scroll and makes them want to follow.
> 1. Find the single most surprising true fact in this story and build the headline on it: 5 to 9 words, plain English, a name people know, no clickbait. Highlight the 2 to 4 words that carry the surprise.
> 2. Choose a real photo that shows the subject at once: a face, a product or a place, large and sharp, with one clear focus. Avoid logos on a wall, generic circuit boards, handshakes and stock office scenes.
> 3. Add one or two short sentences with the key fact. Someone who reads only the image should understand the news in three seconds.
> 4. Pick a style that differs from the last three posts and suits the photo. Check it at phone size: headline readable, face or product not covered, nothing cut off.
> 5. Write the caption the way you would tell a friend, in flowing paragraphs. Make the first line work on its own. End with a question people will have an opinion on, then a short reason to follow, varied each time, such as "Follow for one big tech story every morning."

If the picture and style do not look good together, change the style in `post.json` and render again. Every week, compare results by style in Buffer and tell the owner which looks bring the most views and shares.

## Steps

1. Make `posts/<date>-<morning|afternoon|evening>/` with `photo.jpg` and `post.json` (copy the one in `posts/2026-12-28-night/`). Put orange headline words between stars. For a video with several slides, use `"slides": [...]`, each with tag, headline, photo, credit, text and optional text2 and seconds.
2. Run `node tools/render.js <folder>`, adding `--video` for the video days. It shrinks text to fit and stops with an error if anything would overlap. Look at the result.
3. Files: `card.jpg` for photo posts, `reel.mp4` (silent) for Instagram with a song from Instagram's library, `reel-music.mp4` for Facebook and X. Credit the music with the line in `tools/music/CREDITS.md`.
4. Upload to Buffer, show the preview, then schedule the posts in Buffer for the posting time, at least 1 hour after the preview. Buffer then sends them even if Claude is not running.
   The owner reviews each post (asked on 28 December 2026: "Next time onwards I'll review. Just before posting, just let me know."). As well as the preview, send a push notification 15 minutes before posting with the full caption, the image and the exact time, and ask them to reply Publish, Stop or with a change. If they do not reply, the post still goes out on time (confirmed by the owner on 28 December 2026).
5. If the owner says stop or asks for a change, delete the waiting Buffer posts first.
   Keep `status.txt` in the post's folder up to date and push it each time: `preparing`, `waiting`, `changing`, `stopped` or `posted`. The safety run reads it, so it never posts something the owner stopped.
6. After the posting time, confirm all of them show as sent. Save captions and links in the folder.

## If something goes wrong

| Problem | Do this |
|---|---|
| Photo site refuses the download | Give Buffer the photo's web address, or choose another licensed photo |
| No suitable photo for the story | Choose the next biggest story |
| Text does not fit | Shorten it, or set another `style` in `post.json`, and run again. `classic` always works |
| Video fails | Send the photo post on time, fix the video after |
| Song not available | Try another library song, or use `reel-music.mp4` |
| One platform fails | Read the error, fix it and retry that platform only. Never resend one still sending |
| Folder or tools missing | Clone this repository again |
