# layoutkit in 50 seconds

[Watch the video](https://shiroe28.github.io/layoutkit-skill/walkthrough.mp4) · [Open the setup guide](../../README.md#design-a-page-in-the-studio)

**Not your average design skill.** [Give your AI tool the design rules](../../README.md#add-the-skill-to-your-ai-tool), or open the [visual studio](../../README.md#design-a-page-in-the-studio) to preview and edit layouts before you ask AI to build. You can use both together.

The instructions appear on screen, so you can follow the video with the sound off.

## Walkthrough

| Time | What happens |
| --- | --- |
| 0:00 | A page bursts apart and the camera flies through its red ring. |
| 0:05 | With the skill installed, try "Use layoutkit to design a café website." The skill guides spacing, type and color. |
| 0:08.3 | Or preview six website layouts in Studio. |
| 0:11.7 | Choose **Restaurant or café** to load Juniper. |
| 0:16.7 | Double-click the dinner hours, type the new schedule, then press Enter. |
| 0:21.7 | Click **Copy Master Prompt**. Paste the result into your AI coding tool. |
| 0:26.7 | In our test, the generated page kept the copy and order of all eight sections. It fit at 375, 768 and 1280 pixels wide. |
| 0:31.7 | Juniper’s mobile reservation screen stays in view as the website switches to the Tally dashboard. |
| 0:36.7 | Compare estimated skill input tokens for a UI fix, landing page, app screen and all rules. The edited Juniper test prompt is counted separately. |
| 0:42.5 | The pieces reassemble. Open the studio in your browser, pick a website or app template, and paste the Master Prompt into your AI tool. |

## About the test build

The edited Juniper prompt was 9,060 characters, or about 2,265 tokens on its own. It included the new dinner hours and a link renamed from Gift cards to Journal. The test also moved Visiting above The room. The studio close-ups show selected steps, and the scrolling page is a screenshot of the actual test build. The photo areas are intentional placeholders.

The app screens are the studio's **Web app dashboard** and **Table booking** templates, captured by `capture.sh` with headless Chrome. The Juniper hero art in the website shot was rendered with `blender/render_hero.py` from Juniper's design.md. The chart reflects the rules at render time, before the music player was added. Run `node scripts/token-budget.mjs` from the project root to refresh the estimates in `src/Composition.tsx` before rendering. Each bar counts the skill body and relevant rules at four characters per token. The estimates exclude model output.

## Rebuild the video

Only video editors need these tools. Use Node.js 22.13 or newer, Python with NumPy, Blender 5.3 and FFmpeg. From this folder run the following commands with Blender on your PATH.

~~~sh
npm ci
python score.py
blender -b --factory-startup -P layout.py -- public/form
sh capture.sh
npm run preview
~~~

In a second terminal in this folder, run the following to make a shareable MP4 with its playback index at the front.

~~~sh
npm run render -- --muted
ffmpeg -i out/layoutkit.mp4 -i public/score.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart out/share.mp4
~~~

The timeline in `src/Composition.tsx` runs at 24 frames per second. The opening and closing share 76 transparent Blender frames. The motion, light and camera paths live in `layout.py`. The music, impacts and clicks in `score.py` follow a 144 BPM beat. The screenshots are local files in `public/`; `capture.sh` refreshes the three app shots from the studio's templates through `shots.html`. DM Sans and Instrument Serif load from the installed font packages.
