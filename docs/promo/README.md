# layoutkit in 42.5 seconds

[Watch the video](layoutkit.mp4) · [Open the setup guide](../../README.md#try-the-studio-about-2-minutes)

The video uses on-screen instructions and instrumental music. You can follow it with the sound off.

## Walkthrough

| Time | What happens |
| --- | --- |
| 0:00 | A page bursts apart and the camera flies through its red ring. Choose the layout before asking AI to code it. |
| 0:05 | Compare the six starting layouts. |
| 0:07.5 | In the studio, choose **Restaurant or café** to load Juniper. |
| 0:12.5 | Double-click the dinner hours, type the new schedule, then press Enter. |
| 0:17.5 | Click **Copy Master Prompt**. Paste the result into your AI coding tool. |
| 0:22.5 | In our test, the generated page kept the copy and order of all eight sections. It fit at 375, 768 and 1280 pixels wide. |
| 0:27.5 | Compare how much text the skill needs for different tasks. |
| 0:35 | The pieces reassemble. Download and unzip the project, open `studio/index.html` and pick a template. |

## What the numbers mean

The skill directs your AI tool to read the rules for the task. A small fix uses about 1,783 tokens of instructions, a new landing page about 4,305 and the whole set about 7,063. Run `node scripts/token-budget.mjs` from the project root to check the current estimates.

The edited Juniper prompt was 9,060 characters, or about 2,265 tokens on its own. It included the new dinner hours and a link renamed from Gift cards to Journal. The test also moved Visiting above The room. The studio close-ups show selected steps, and the scrolling page is a screenshot of the actual test build. The photo areas are intentional placeholders.

These figures use four characters per token. They exclude model output, chat history and other tools. Actual usage depends on the model and task.

## Rebuild the video

Only video editors need these tools. Use Node.js 22.13 or newer, Python with NumPy, Blender 5.3 and FFmpeg. From this folder run the following commands with Blender on your PATH.

~~~sh
npm ci
python score.py
blender -b --factory-startup -P layout.py -- public/form
npm run preview
~~~

In a second terminal in this folder, run the following to make a shareable MP4 with its playback index at the front.

~~~sh
npm run render
ffmpeg -i out/layoutkit.mp4 -c copy -movflags +faststart out/share.mp4
~~~

The timeline in `src/Composition.tsx` runs at 24 frames per second. The opening and closing share 76 transparent Blender frames. The motion, light and camera paths live in `layout.py`. The music, impacts and clicks in `score.py` follow a 96 BPM beat. The screenshots are local files in `public/`. DM Sans and Instrument Serif load from the installed font packages.
