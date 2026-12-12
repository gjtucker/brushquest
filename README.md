# BrushQuest

[Play BrushQuest](https://gjtucker.github.io/brushquest/)

An independent, MIT-licensed brushing coach for the browser, inspired by Hum Kids. No affiliation with Colgate. Original fantasy illustrations and characters were generated for this project. The 3D mouth and toothbrush are procedural Three.js meshes. Dependency notices are in public/third-party.txt.

## Fantasy journey

Journey has nine worlds, each with four islands and a treasure chest. Swipe horizontally, use the arrows or open the world selector to preview any world. Start brushing follows the active island. Select a completed island to replay it. Each of the 36 stops pairs a route through all six zones with a collection challenge. The fourth island in a world mixes the three challenges.

One completed two-minute session at the active island advances the path. Both camera and timer sessions count. Quitting early, replaying an earlier island and playing a free game do not move the path forward. Older completed sessions from before the journey update receive one stop of credit each. No need to brush extra times to progress.

Every world has a different companion. During each brushing, the egg begins to crack in zone three and hatches in zone six. The hatch follows the timer so a missed camera reading cannot block it. The four lights below the egg show how many items you have collected in the current zone. Finish the first island to keep that world’s companion. Replays and free games also show the hatching animation.

Gear contains 11 toothbrush designs, 10 masks, nine hatchlings and six sea friends. Two brushes and a starter mask are available immediately. Each world awards a mask at its first island and a brush at its fourth. Brushes affect the 3D guide and its static fallback. Masks appear on Finn and on the live camera when a face is detected. Equipping a friend replaces Finn on the map. Headwear and mask selection are independent in camera mode. Each profile stores its own equipment and path in the browser. The real camera target remains the colored red brush end regardless of the selected design.

## Comparison

The reference is [Colgate’s US App Store description and five screenshots](https://apps.apple.com/us/app/hum-kids-by-colgate/id1541616251). They describe features, without specifying the recognition algorithm. BrushQuest implements original games and artwork. It has no access to Colgate accounts, rewards or historical data.

| Advertised Hum Kids feature | BrushQuest |
| --- | --- |
| Two-minute AR games | Live mirrored camera, brush marker and motion-triggered effects. Timer-only play also works. |
| Guidance on where and how to brush | A moving 3D brush demonstrates outside, inside and biting surfaces on six prompted zones. The interactive guide lets you cycle through all 18 views. |
| New levels and rewards | Collect pearls, unlock surface challenges at six stars and streak challenges at 18. All 15 companions double as face-tracked headwear. |
| Camera costumes and photos | Choose Headwear during camera setup. Save photo asks for confirmation before downloading one PNG locally. |
| Multiple children and a parent area | Local profiles with separate progress, a four-digit PIN gate, daily goals, missed sessions and detailed reports. |
| Identifying missed spots | The report marks intervals with low observed activity. Optional calibration compares left, front and right handle positions. Actual tooth coverage is unknown. |

## Getting started

Use Node.js 22.12+ or 24 and npm. Run `npm ci` and `npm run dev`. For production, run `npm run build` and serve dist/ from an HTTPS directory with correct WebAssembly MIME types. Enable gzip or Brotli. The 3D module loads when needed. Camera mode additionally fetches the local MediaPipe runtime (about 15 MB before compression) and face model. Camera permission and Web Crypto require HTTPS or localhost. Use a top-level tab or allow camera access in the embedding frame.

## GitHub Pages

For ongoing development, keep the source in the repository root with `package.json`, `public/` and `.github/workflows/pages.yml`. GitHub Desktop or Git can add all of the files at once, including dotfiles. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**. Push to `main` or run **Publish BrushQuest to GitHub Pages** from the Actions tab on `main`. The workflow installs the locked dependencies, tests and builds the project, then deploys only the contents of `dist/`. Later pushes to `main` rebuild the site. Keep development changes in the source files.

For a one-time static upload without Actions, use the extracted contents of the Pages build archive in a separate repository or deployment branch. Keep `index.html` at the top level with all asset folders next to it. Under **Settings → Pages**, select **Deploy from a branch**, choose that branch and `/(root)`, and save.

Open the HTTPS site directly and allow camera access there. The build supports both a user site and a project path such as `https://USERNAME.github.io/BrushQuest/`. Moving to a new origin starts a new local profile. Camera permissions and saved progress stay with the original origin. Sites under the same GitHub Pages hostname share browser storage, so use a separate origin for unrelated or untrusted content.

## Play

1. Place the device securely at face height in even light, away from water. A grown-up should supervise young children. Use the player icon to switch players, or choose Parent dashboard to add a child. Progress from the earlier version moves to Player 1 on the same browser and origin.
2. Open 3D guide to try the demonstration. Select Start brushing for the camera or timer. Point the red cap at the camera with at least two different colored dots visible. Wait for the ring. Headwear and snapshots are optional.
3. For position feedback, choose Calibrate positions. Hold the brush at your left teeth, front teeth and right teeth, marking each pose. Keep the device still. Samples are relative to mouth position and expire at the end of that session. Skip calibration to track motion only.
4. Follow six prompts for 20 seconds each. A camera star requires eight seconds of detected movement during the prompt, with a matching position when calibrated. The clock continues if tracking drops out. Timer mode awards one star for each timed interval. Pause to switch from camera to timer, or leave without saving. Sound controls music, chimes and spoken prompts. Settings has separate switches for guidance and the original music. Each world has its own musical variation, played locally using Web Audio. The score softens during guidance cues. The operating system’s reduced motion setting disables decorative movement and particle effects.
5. Open Gear and select Free play to choose unlocked games. For parents, open Progress → Parent dashboard, set the PIN, choose a profile and expand a completed session. The daily target is two completed sessions. Counts of missed sessions exclude today and days before the profile existed. The dashboard can rename players and reset individual progress.

## Hands-free camera setup

Select an island and choose **Use camera**. Center your face in the oval and hold the brush near your mouth. The outline turns mint when your eyes and face size are in range. With **Dotted brush**, the app also waits for the red bottom cap. Hold both in view for about half a second. A 3–2–1 countdown starts the lesson. Losing the required detections, opening a dialog, calibrating, or hiding the tab interrupts the countdown. The manual **Start now** button remains available when the cap is visible, including if the face model fails to load. Use the auto-start switch to keep the setup open. This preference is saved locally.

**Any brush · timed** keeps the live mirror, headwear and guidance. It starts after face alignment alone and awards timed stars. **Use timer only** turns the camera off. Neither mode measures brush motion. The dotted mode estimates motion from the cap location and optionally checks which side you hold the handle toward. A single image of a shaft does not uniquely specify depth or rotation around its long axis. Neither the tracker nor the simulator can tell which teeth the bristles actually touch.

With WebGL 2, open **3D guide → See brush base** and turn the slider to inspect the seven raised markers around the bottom. Their positions are estimates from the supplied photograph. The model has no measured physical dimensions.

## Tracking lab

Open **Settings → Tracking lab** in a WebGL 2 browser. The lab renders local 3D scenes without starting a camera. Choose a seed and a scene type. **Run 60 scenes** restarts at scene 1. **Review scene** replays a frame without changing the batch statistics. **Save CSV** exports the parameters, projected ground truth and detector measurements. The seed fixes poses and scene parameters. Rendering and face detection may vary slightly by device. The CSV index is zero-based.

The mixed set cycles through a red dotted cap, manual brush, unmarked electric brush and no brush. Each scene varies the head, skin, hair, clothes, hand position, distance, tilt, depth, roll, scale, background, exposure, color temperature, blur and noise. Positions use a 320 × 240 pixel image before mirroring. The origin is at the upper left. Angles increase clockwise from the right. The yellow line is the projected mouth-to-handle direction, mint marks the live cap detector's result, and pink shows an experimental shaft estimate.

- Cap success requires the detected center to be within a projected cap radius. Out-of-frame caps still count as trials. False cap detections count all positives on the three other scene types.
- The shaft experiment looks for two contrasting edges along rays from the mouth. A success requires a direction within 15 degrees on an unmarked brush. Abstentions count as misses. The default test supplies the exact mouth position and face width. Select **Use face detector** to run the same local face model as the game and measure the effect of landmark error.
- The simulator supports repeatable tuning and regression tests. It does not train a model, change your personal calibration or validate real-world performance. Validate on independent seeds and physical devices before changing thresholds. In particular, these stylized faces, simple backgrounds and still frames cannot capture all real lighting, motion and occlusion.

The samples in `benchmarks/` use seed 42 and the same 60 scenes in both runs. In this run the cap tracker localized 14 of 15 dotted caps with no false positives in 45 controls. The remaining cap was out of frame. The ordinary-brush estimator was within 15 degrees on 17 of 30 trials with known landmarks and 13 of 30 using detected landmarks. This experiment is kept out of scoring.

## Camera framing

During a camera session the mirrored preview fills the browser viewport. The timer, stars and collectibles appear at the top. The brushing guide and pause control sit at the bottom. Tap the framing icon below sound to see the entire uncropped image, then tap it again to fill the screen. Switching to timer mode stops the camera and restores the larger 3D guide.

## Tracking, privacy and limitations

The app samples video at about 15 Hz at a 320-pixel analysis width. tracker.js finds small colored regions against a red background using typed arrays and connected components. Movement is estimated from recent displacement relative to dot radius. [MediaPipe BlazeFace](https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite) supplies face landmarks locally. There is no Bluetooth connection. Headwear and position calibration require face detection. Static renders of the same model support browsers without WebGL2.

This is a habit coach. Similar objects, head motion, glare, dim light and obscured dots can affect results. Upper versus lower jaw and surface selection follow the prompts. Brush contact, pressure and cleanliness cannot be verified. A real brush and a range of devices still need testing.

Video frames and face positions stay in memory. The optional photo download is a separate file outside the app. Profile nicknames, preferences, session results and a salted PIN hash use localStorage. The PIN discourages casual access to parent controls. It does not encrypt device data or restrict profile switching. There is no account recovery, server sync or analytics. Clearing site data removes the PIN and all profiles. The coaching prompts are fixed MP3 files generated offline using Kokoro 82M v1.0 (af_heart, speed 1.02, kokoro-js 1.2.1, quantized ONNX). No speech API, microphone or runtime speech model is used. The original model is available at [Kokoro ONNX](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX). In Settings, choose **Hear the coach** to sample the voice with sound and guidance enabled.

## Verification

- `npm test` tests synthetic marker frames, position matching, challenge scoring, migration and missed sessions.
- After building, run `npm run preview -- --port 3000` and execute `node check.mjs` and `node visual.mjs` in another terminal. Set CHROME for a Chromium path other than /usr/bin/chromium, and TEST_URL for a different server. The first check exercises the static fallback, accelerated timer, hatching, reward layouts, companion selection, music preferences, simulated camera, progress and PIN. The second checks WebGL rendering, surface views, session layout and the parent report. Run `node maps.mjs` for world navigation and gear checks and `node adventure.mjs` for an accelerated four-stop journey with reloads and equipment unlocks.
- Run `node handsfree.mjs` to check audio decoding and playback, framing, countdown, cancellation and the ordinary-brush mirror with simulated video and face landmarks. Run `node lab.mjs` to test the actual renderer, both landmark modes, review and CSV downloads. Both scripts use the production build and the same CHROME and TEST_URL options.
- To regenerate the static guide, serve the current production build on localhost port 3000, run `node stills.mjs` and rebuild.
