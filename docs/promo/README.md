# layoutkit in 45 seconds

[Watch the video](https://shiroe28.github.io/layoutkit-skill/walkthrough.mp4) · [Open the setup guide](../../README.md#try-the-studio-about-2-minutes)

**Not your average design skill.** [Give your AI tool the design rules](../../README.md#give-your-ai-tool-the-rules), or open the [visual studio](../../README.md#try-the-studio-about-2-minutes) to preview and edit layouts before you ask AI to build. You can use both together.

The instructions appear on screen, so you can follow the video with the sound off.

## Walkthrough

| Time | What happens |
| --- | --- |
| 0:00 | A page bursts apart and the camera flies through its red ring. |
| 0:05 | With the skill installed, try "Use layoutkit to design a café website." The skill guides spacing, type and color. |
| 0:08.3 | Or preview all six layouts in Studio. |
| 0:11.7 | Choose **Restaurant or café** to load Juniper. |
| 0:16.7 | Double-click the dinner hours, type the new schedule, then press Enter. |
| 0:21.7 | Click **Copy Master Prompt**. Paste the result into your AI coding tool. |
| 0:26.7 | In our test, the generated page kept the copy and order of all eight sections. It fit at 375, 768 and 1280 pixels wide. |
| 0:31.7 | Compare how much text the skill needs for different tasks. |
| 0:37.5 | The pieces reassemble. Download and unzip the project, open `studio/index.html` and pick a template. |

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
npm run render -- --muted
ffmpeg -i out/layoutkit.mp4 -i public/score.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart out/share.mp4
~~~

The timeline in `src/Composition.tsx` runs at 24 frames per second. The opening and closing share 76 transparent Blender frames. The motion, light and camera paths live in `layout.py`. The music, impacts and clicks in `score.py` follow a 144 BPM beat. The screenshots are local files in `public/`. DM Sans and Instrument Serif load from the installed font packages.
