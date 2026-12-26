# BrushQuest

[Play BrushQuest](https://gjtucker.github.io/brushquest/) · [Watch the 30-second demo](https://gjtucker.github.io/brushquest/demo.mp4)

An independent, MIT-licensed brushing coach for the browser, inspired by Hum Kids. No affiliation with Colgate. Original fantasy illustrations and characters were generated for this project. The 3D mouth and toothbrush are procedural Three.js meshes. Dependency notices are in public/third-party.txt.

## Fantasy journey

Explore all 18 worlds in any order. New players have **736 distinct brushing stops**, enough for 368 days at two sessions per day. The game combines 18 illustrated settings with different zone routes, three collection games, changing targets, chapter stories and lighting. The worlds and game mechanics recur as the combinations change.

Choose **How to play → Watch 30-second demo** for a guided example with a simulated camera. The video and English captions load only when requested.

Use the arrows or tap the world name to change worlds. Drag to explore, pinch or use + and − to zoom, and tap the ground to move your character. With the map focused, arrow keys pan and + and − zoom. The folded map shows the whole world at once. Tap one to travel there or use the crosshair to return. Tap a landmark to choose a brushing quest. After your first quest, **Brush now · Timer** starts the suggested stop without a camera. Use **Camera & quest preview** to see the quest or choose a camera mode. New companions and guardian rescues still open their story previews. A locked landmark offers **Show the way**.

The first two worlds each have three islands with four brushing stops apiece. Every two worlds, the map grows by one island. Glowwood and Frost Peaks have five stops per island, and later worlds have six. The last two worlds each have eleven islands and 66 stops. Each stop still covers all six brushing zones.

In Sky Islands, the first fork on Cloudhaven leads to Kite Cove and Gusty Gap. Finishing either branch opens its bridge. The first chest also opens both bridges. Later worlds have longer routes that split and rejoin. Visit the other branches whenever you like. Clear every stop in a world to get a shortcut to the next unfinished world, or stay to explore. The world picker shows island counts and completed stops.

Tap the companion at base camp or the quest button for a treasure hunt. Find three sparkling items in any order and collect 15 coins once per world and player. Hunting works even on locked islands. It never changes brushing progress or streaks.

Each session visits all six zones. Collect up to 60 treasures in a session, ten per zone. A zone fills after three quarters of its time with dotted tracking, or 95% with the timer. An egg appears only on the first stop of a world, where it cracks in zone three and hatches in zone six. Finish that stop to keep the companion. In every later session the companion is already out and catches the treasure. Both camera and timer sessions count. Replays and free play count toward habits and pay coins without advancing the route. Leaving early gives no rewards.

## Guardians and adventures

Each world has its own short narrated opening, ambient effects, music and guardian. Local time selects dawn, day, sunset or night without using location. The map shows effects such as a waterfall in Sky Islands, drifting petals in Bloom Valley and fish in Coral Kingdom. Reduced motion turns off the moving scenery. The camera view keeps the encounter to the side so the player can still see the brush and their face.

- Complete the first quest in a world to hatch a friend. Three different completed stops in that world grant wings and one extra coin on new quests there.
- Treasure stops show a chest and six gems. Each completed zone lights one gem, even if the camera loses the brush. The first clear adds ten coins. Collecting 40 items on that first clear adds three more. Replays keep the gem sequence.
- Tap the island name to locate the guardian. The last island’s chest is a rescue encounter, reachable without clearing every branch. Each zone releases a crystal. Finish the regular six-zone round to break the spell and earn an unowned wearable from that world if any remain. A friend whose final chest was cleared in an older save already has its guardian form.
- See all 18 guardians in **Progress**. Equip one here or in **Gear → Friends** for two extra coins on new quests in any world. This replaces the winged bonus. Equipped forms also appear on the map and in the camera.
- A stop's ID and number of local plays determine a collection target, a set of zones to fill or two marked star zones. Goals rotate on replays. On a new stop, completing the optional goal earns three coins. Collecting eight items in a surprise zone adds one more. All bonuses are awarded on completion, with no extra brushing time.

## Move a game to another device

Open **Progress → Parent dashboard**, solve the multiplication question, select a player and tap **Progress link**. Copy the URL or use the device share sheet when available. Open it on the other device and confirm the parent prompt. For a home-screen app with its own storage, open its parent dashboard and use **Paste link**. The imported player gets a new local nickname. Rename them from the dashboard.

The link contains a snapshot of earned stops, map positions, unlocks, hunt flags, coins, star total, earned badges and equipped items. Names, dates, current streak, individual session records, offline adjustments, replay counts, brush scans and camera data stay on the original device. Habits start fresh on the copy. Neither copy updates the other. Anyone with the link can read or duplicate this progress. URLs can persist in chat or browser history. Keep the link with people you trust.

The browser omits the fragment after `#` when requesting the page from GitHub Pages. The app clears that fragment from the active address before displaying the confirmation. The versioned format in `passport.js` uses bit fields, run lengths for zero bytes and a checksum to catch copying errors. There is no encryption or authentication of scores. The decoder accepts only bounded fields and creates a separate player after confirmation.

## Rewards and photos

- Every completed session ends with a choice of three chests. The chosen chest holds a small (2–4), middling (5–7) or large (9–12) pile of coins. Only the selected chest opens. Its coins arc into a counter and any new wearable rises from the chest. Tap to skip the reveal, or wait for the results. Reduced motion shows the open chest and prize immediately. The other two stay closed and fade away. Finishing an island for the first time adds 10. The prize is saved before the pick, so leaving the screen loses nothing. These are in-game coins only.
- A new adventurer gets a themed mask on their first starting island. Other chests, aside from the first guardian rescue in a world, have a 9% chance of also holding a new wearable while any remain. Surprise gear comes from the current world first. Each world’s shop carries a brush and ten wearables, including five hats, a mask, goggles, headphones, face paint and an aura. Two brushes and the Starlight mask are free.
- Choose **Gear → AR gear** to see your collection or browse by world. **Try on with camera** previews gear without spending coins or saving a picture. Each player can equip one wearable at a time alongside a companion and a brush for the 3D guide. There are 20 brushes, 181 wearables including the free Starlight mask, 18 hatchlings and six sea friends. Progress shows 17 achievements, including streaks and exploration milestones.
- After a session, choose **Take a victory photo** to open the camera. Hold up your brush, choose an owned wearable and press Take photo. A three-second countdown precedes the shot. Your equipped brush also appears as a sticker. Retake, download a local PNG or close to discard. Face effects need a visible face and the local detector.
- Existing saves keep sessions, gear, coins and unlocked routes. Worlds where a player finished a map quest before this update keep their original seven islands and six stops per island, plus any new islands beyond seven. Unstarted worlds use the new progression. The journey total reflects each player’s maps.

## Fantasy gear

Find Dragonfire Brush (10 coins) and Crystal Teeth (15 coins) on the Fantasy gear shelf in the shop. Dragonfire sends sparks at a little slime as a zone fills; it does not change scoring, brushing motion, or timing. Crystal Teeth change the look of the 3D guide without changing tooth positions. Open Gear → Teeth after equipping them to turn on the optional face-tracked grin beside the face; no extra tracking model is needed. The grin preference stays on the device. New progress links preserve the gear and also open existing version 1 links.

## Parent controls

Open **Progress → Parent dashboard** and solve a short multiplication problem. Choose a player to edit the nickname or set 20, 25 or 30 seconds per zone. The default is six 20-second zones for two minutes total. Longer options last 2½ or 3 minutes. Each saved report retains its session duration.

One brush on a local calendar day keeps a streak alive. The daily goal is two brushes. The current day has until midnight to keep yesterday’s streak. Use **Edit streak** to record one or two offline brushes per day for a single date or vacation range. Clear offline removes those entries only. Corrections affect the chart, streak and habit achievements. They never create camera readings, coins, stars or map progress. Earned badges stay earned.

## Snake Clash gifts

Off by default. Open **Progress → Parent dashboard**, choose a player and turn on **Snake Clash gifts**. Each finished brushing then brings a gift in [Snake Clash](https://gjtucker.github.io/snakeclash/), up to two a day. Offline entries bring none. The first switch-on on a device adds one gift to try it. The map gets a **Snake Clash** button, and the results screen offers to open the gift.

BrushQuest keeps a counter under `brushquest-gifts-v1` with a random ID and a number, and nothing else about the player. Snake Clash is served from the same site and reads that counter, then stores how many gifts it has opened in its own save. Home-screen apps on an iPad or iPhone each keep their own storage, so the button to Snake Clash also carries the counter in its link. On those devices always start Snake Clash with that button, not from an icon of its own.

## Adding content

For a new world with ID `n`, add its backdrop as `public/world{n}.webp` and its 344 × 224 world picker image as `public/art/atlas{n}.webp`. Under `public/art/`, provide a transparent 1536 × 1024 `land{n}.webp` with a clear center, plus three transparent 512 × 512 landmarks starting at `place{3*n}.webp`. All islands in a world share the ground asset. The original nine worlds keep their existing landmark indices.

Append new worlds in `journey.js` without reordering existing IDs. Add a row layout in `routes` and include a name for every island, the terrain and landmark mapping, brush palette, original mask name, eye spacing and eye position. Preserve all previously assigned gear IDs. The existing 19 masks occupy IDs 0–18 and the extra sets use nine consecutive IDs per world starting at 19. Add a new set to `wearables.js` with matching art under `public/wear/`, eye anchors, colors and emblem. The `mask` save field covers all face-tracked wearables. Add a treasure hunt story in `map.js`. The island coordinates and landmark layouts live in `voyage.js`, bridge unlocks in `journey.js` and hunt rewards in `relics.js`. Add the companion and color in `magic.js`, guardian title and gem color in `legends.js`, ambience in `skies.js`, and musical settings in `sound.js`. Supply transparent `public/art/wing{n}.webp` and `public/art/guardian{n}.webp` plus a `public/voice/story{n}.mp3` opening. Extend the link format with a new version while keeping the original reader for older links. Provide the matching WebP files under `public/` for the world and mask, plus `public/art/` for the baby and drop. Generate fallback frames with `FROM_BRUSH=<first new brush ID> node stills.mjs` against a local production build and rebuild. Run `npm test` for route, art and gear checks. Use `baseFor` and `locationOf` for stable save IDs. Short routes omit unused slots, and islands beyond seven use a separate ID range. Update the save migration before removing any playable stops or bridges.

## Comparison

The reference is [Colgate’s US App Store description and five screenshots](https://apps.apple.com/us/app/hum-kids-by-colgate/id1541616251). They describe features, without specifying the recognition algorithm. BrushQuest implements original games and artwork. It has no access to Colgate accounts, rewards or historical data.

| Advertised Hum Kids feature | BrushQuest |
| --- | --- |
| Two-minute AR games | Live mirrored camera, brush marker and motion-triggered effects. Timer-only play also works. |
| Guidance on where and how to brush | A moving 3D brush demonstrates outside, inside and biting surfaces on six prompted zones. The interactive guide lets you cycle through all 18 views. |
| Rewards | Collect up to 60 treasures a session and pick one of three chests. All 24 companions double as face-tracked headwear. |
| Camera costumes and photos | Face-tracked headwear, masks and an optional post-session photo with a brush sticker. |
| Multiple children and a parent area | Local profiles with separate progress, a multiplication question, daily goals, missed sessions and detailed reports. |
| Identifying missed spots | The report marks intervals with low observed activity. Optional calibration compares left, front and right handle positions. Actual tooth coverage is unknown. |

## Getting started

Use Node.js 22.12+ or 24 and npm. Run `npm ci` and `npm run dev`. For production, run `npm run build` and serve dist/ from an HTTPS directory with correct WebAssembly MIME types. Enable gzip or Brotli. The 3D module loads when needed. Camera mode additionally fetches the local MediaPipe runtime (about 15 MB before compression) and face model, plus the local [MediaPipe Pose Landmarker](https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task) lite model (5.8 MB) for the dotted cap. My brush also loads the local [MediaPipe Hand Landmarker](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task) model (7.8 MB) on demand. Camera permission requires HTTPS or localhost. Use a top-level tab or allow camera access in the embedding frame.

## GitHub Pages

For ongoing development, keep the source in the repository root with `package.json`, `public/` and `.github/workflows/pages.yml`. GitHub Desktop or Git can add all of the files at once, including dotfiles. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**. Push to `main` or run **Publish BrushQuest to GitHub Pages** from the Actions tab on `main`. The workflow installs the locked dependencies, tests and builds the project, then deploys only the contents of `dist/`. Later pushes to `main` rebuild the site. Keep development changes in the source files.

For a one-time static upload without Actions, use the extracted contents of the Pages build archive in a separate repository or deployment branch. Keep `index.html` at the top level with all asset folders next to it. Under **Settings → Pages**, select **Deploy from a branch**, choose that branch and `/(root)`, and save.

Open the HTTPS site directly and allow camera access there. The build supports both a user site and a project path such as `https://USERNAME.github.io/BrushQuest/`. Moving to a new origin starts a new local profile. Camera permissions and saved progress stay with the original origin. Sites under the same GitHub Pages hostname share browser storage, so use a separate origin for unrelated or untrusted content.

## Play

1. Place the device securely at face height in even light, away from water. A grown-up should supervise young children. Use the player icon to switch players, or choose Parent dashboard to add a child. Progress from the earlier version moves to Player 1 on the same browser and origin.
2. Open 3D guide to try the demonstration. Select **Start brushing** or **Camera & quest preview** to choose a mode. Point the red cap at the camera with at least two different colored dots visible. Wait for the ring. Headwear and snapshots are optional.
3. For position feedback, choose Calibrate positions. Hold the brush at your left teeth, front teeth and right teeth, marking each pose. Keep the device still. Samples are relative to mouth position and expire at the end of that session. Skip calibration to track motion only.
4. Follow six prompts for 20 seconds each by default. With the dotted brush, treasure is collected while the brush is moving, and also while the camera cannot find the brush at all: a child is never marked down for something the tracker missed. Only a brush that is in view and holding still stops the count. Calibrated positions give a hint and do not affect the score. The six stars on the results screen fill in tenths, and each session adds its rounded star count to the lifetime total that unlocks friends. Timer mode fills each zone as its time runs. Pause to switch from camera to timer, or leave without saving. Sound controls music, chimes and spoken prompts. Settings has separate switches for guidance and the original music. Each world has its own musical variation, played locally using Web Audio. The score softens during guidance cues. The operating system’s reduced motion setting disables decorative movement and particle effects.
5. Open Gear and select Free play to choose unlocked games. For parents, open Progress → Parent dashboard, solve the multiplication problem, choose a profile and expand a completed session. The daily target is two completed sessions. Counts of missed sessions exclude today and days before the profile existed. The dashboard can rename players and reset individual progress.

## iPad home-screen zoom

When opened as a home-screen app, BrushQuest keeps the page at its normal size. Pinch the map itself or use its + and − buttons to zoom the islands. To magnify the whole app, turn on **Settings → Allow page zoom**, or open BrushQuest in Safari for normal browser zoom.

## Hands-free camera setup

Select an island and choose **Use camera**. Center your face in the oval and hold the brush near your mouth. The outline turns mint when your eyes and face size are in range. With **Dotted brush**, the app also waits for the red bottom cap. Hold both in view for about half a second. A 3–2–1 countdown starts the lesson. During the countdown a brief loss of tracking pauses the clock for up to 350 ms. Starting requires fresh readings. Longer gaps, opening a dialog, calibrating or hiding the tab reset the countdown. If the oval stays dark and tracking struggles, try a light in front of the player. The manual **Start now** button remains available when the cap is visible, including if the face model fails to load. Use the auto-start switch to keep the setup open. This preference is saved locally.

**Timed** keeps the live mirror, headwear and guidance. It starts after face alignment alone and awards timed stars. **Use timer only** turns the camera off. Neither mode measures brush motion. The dotted mode estimates motion from the cap location and optionally checks which side you hold the handle toward. A single image of a shaft does not uniquely specify depth or rotation around its long axis. Neither the tracker nor the simulator can tell which teeth the bristles actually touch.

With WebGL 2, open **3D guide → See brush base** and turn the slider to inspect the seven raised markers around the bottom. Their positions are estimates from the supplied photograph. The model has no measured physical dimensions.

## My brush • experimental

In **Use camera → My brush**, calibrate a plain manual or electric toothbrush without markers. Use even lighting and a background that contrasts with the handle. Keep fingers near the base so the shaft is visible.

1. Choose **Scan my brush**. Fit the upright brush between the ends of the guide, bristles up. Turn the handle slowly while the app samples the centerline and cross-sections. Alternatively, choose **Use a short video**. Start with a steady shot of the entire brush. Tap its head tip and handle base in the first frame. The app straightens the view and reads up to three seconds of the clip.
2. Face the camera and show how you hold the brush at your left, front and right teeth. Hold each pose until the next prompt. If the grips look too similar on screen, choose **Skip side practice** to use direction and movement alone.
3. Try moving the brush. The gold line shows the estimated handle direction and turns mint with movement. Check that it follows the handle before choosing **Save & use brush**. If it doesn’t, retry or use the timer. One saved profile per player loads automatically on future camera visits. **Rescan** replaces it only after saving. **Forget** deletes the profile.
4. Center your face and hold the visible handle near your mouth for the countdown. Stay far enough back for the camera to see part of the shaft. When tracking is uncertain, the line disappears. The timer continues and awards the stars. Parent reports list estimated visible and moving time separately from scored dotted-cap activity.

The profile is a small model of three shaft radii relative to brush length, three representative RGB colors and optional practice angles with a tolerance for each grip. Side practice rejects unstable samples. The tolerance ranges from 16° to 28° based on the spread of accepted angles. Previously saved profiles still work with their original 28° limit. A tapered shaft is projected along candidate directions near the detected mouth. The tracker checks color, paired edges, width, fit and competing directions. A nearby hand can help choose between directions. If the hand model fails, optical matching still works. The app saves no footage, face landmarks, body landmarks or hand landmarks.

This estimates a **2D direction in the camera image**. A single camera cannot reliably recover full 3D rotation, particularly roll around a smooth handle, depth, bristle contact or exact tooth coverage. End-on views, occlusion, glare and very thin shafts are especially hard to track. This is experimental coaching. Use **Timed** or **Use timer only** if it does not work with your brush.

## Tracking lab

Open **Settings → Tracking lab** in a WebGL 2 browser. The lab renders local 3D scenes without starting a camera. Choose a seed and a scene type. **Run 60 scenes** restarts at scene 1. **Review scene** replays a frame without changing the batch statistics. **Save CSV** exports the parameters, projected ground truth and detector measurements. The seed fixes poses and scene parameters. Rendering and face detection may vary slightly by device. The CSV index is zero-based.

The mixed set cycles through a red dotted cap, manual brush, unmarked electric brush and no brush. Each scene varies the head, skin, hair, clothes, hand position, distance, tilt, depth, roll, scale, background, exposure, color temperature, blur and noise. Positions use a 320 × 240 pixel image before mirroring. The origin is at the upper left. Angles increase clockwise from the right. The yellow line is the projected mouth-to-handle direction, mint marks the live cap detector's result, and pink shows the uncalibrated estimate. Cyan shows the calibrated estimate from a separate upright scan.

Choose **Dim evening room** for harder scenes modeled on a child brushing by lamplight: a warm color cast, sensor noise amplified by camera gain, a smaller face, a brush turned partly away, sometimes both hands on the handle and sometimes a second person in view. The cap tracker now smooths grainy frames and corrects a warm white balance before reading colors. With several faces in view, the game follows the large, central face nearest the cap. On 120 scenes per seed, 90 with a dotted cap and 30 without a brush, using the face detector:

| Seed | Room | Cap within one radius, before | After | Right face with a second person, before | After |
| --- | --- | --- | --- | --- | --- |
| 42 | Dim | 38/90 | 76/90 | 19/62 | 47/62 |
| 207 | Dim | 38/90 | 78/90 | 15/57 | 42/57 |
| 42 | Bright | 76/81 in frame | 74/81 | n/a | n/a |
| 207 | Bright | 82/84 in frame | 82/84 | n/a | n/a |

Seed 42 was used for tuning and seed 207 as a check. Neither version reported a cap in the 60 empty scenes of either room. Across 270 bright scenes without a dotted cap on seeds 42, 207 and 7, false cap detections went from five to four, though not on the same scenes: the standard 60-scene run for seed 42 now reports one where it had none. A cap turned fully side-on or wrapped in a hand shows no dots and cannot be found in any light.

- Cap success requires the detected center to be within a projected cap radius. Out-of-frame caps still count as trials. False cap detections count all positives on the three other scene types.
- The shaft experiment looks for two contrasting edges along rays from the mouth. A success requires a direction within 15 degrees on an unmarked brush. Abstentions count as misses. The default test supplies the exact mouth position and face width. Select **Use face detector** to run the same local face model as the game and measure the effect of landmark error.
- The simulator supports repeatable tuning and regression tests. It does not train a model, change your personal calibration or validate real-world performance. Validate on independent seeds and physical devices before changing thresholds. In particular, these stylized faces, simple backgrounds and still frames cannot capture all real lighting, motion and occlusion.

The `benchmarks/fit-*.csv` files compare the original edge search and fitted estimator. Each seed has 60 randomized scenes including 30 ordinary brushes, 15 empty controls and 15 dotted brushes. The simulator fits each brush from 16 separate upright renders. The fit uses no test pose information. Each empty control uses a manual brush profile. Seed 42 was used for tuning and seed 207 for a separate check.

| Seed | Mouth landmarks | Edges within 15° | Fitted within 15° | Fitted false detections on empty scenes |
| --- | --- | --- | --- | --- |
| 42 | Exact | 17/30 | 19/30 | 0/15 |
| 42 | Detected | 13/30 | 14/30 | 0/15 |
| 207 | Exact | 18/30 | 21/30 | 0/15 |
| 207 | Detected | 16/30 | 22/30 | 0/15 |

Results include abstentions as misses. These still-frame tests isolate the optical fit. They do not exercise the live hand cue, temporal motion estimates or practice poses. There is no real-world accuracy claim. Low confidence and missed frames do not affect rewards in My brush mode.

### Updated ordinary-brush benchmark

[Frame-level results](benchmarks/handle-direction.csv) compare the tracker at `c8ddf5d` with `3c9f90e` on identical 320 × 240 synthetic images and detected mouth coordinates. The updated search covers a wider range of mouth offsets, samples farther down the handle, accounts for changes in light and averages nearby directions around a single strong match. Seeds 42, 207 and 701 were used for tuning. Each held-out seed below used 15 manual brushes, 15 electric brushes and 15 empty scenes in the bright room. Run the tracking lab with face detection enabled and the corresponding seed to repeat the current estimator. Rendering and landmark detection vary across devices.

| Held-out seed | Previous within 15° | Updated within 15° | Previous false detections | Updated false detections |
| --- | ---: | ---: | ---: | ---: |
| 85 | 21/30 | 21/30 | 1/15 | 0/15 |
| 121 | 21/30 | 20/30 | 0/15 | 1/15 |
| 997 | 20/30 | 25/30 | 0/15 | 0/15 |
| 402 | 20/30 | 23/30 | 0/15 | 0/15 |
| Total | 82/120 | 89/120 | 1/60 | 1/60 |

Missing estimates count as misses. Of the 31 remaining ordinary-brush cases in the updated run, eight were outside 15° and 23 had no estimate. This checks a projected handle angle on simulated frames. Real-world accuracy, bristle orientation, contact and cleaning quality remain unverified.

### Dim-room tracking checks

The face detector favors the person inside the oval. If the first pass misses the center, it tries again on a magnified, contrast-adjusted crop. This leaves the mirror and photos unchanged. The marker detector adjusts for illumination and centers the ring on the red shell around the dots. Cap and hand motion are filtered separately. Ordinary brush fitting compensates for warm light in noisy images.

[Frame-level comparison](benchmarks/room-tracking.csv) uses the same 320 × 240 pixels for the previous version (`675e5a0`) and the updated pipeline. In Tracking lab, enable face detection, use the mixed brush batch and run 60 frames per seed. We used dim seeds 163, 368 and 903 plus bright seed 1351 after tuning. A face match requires the mouth estimate to be within a quarter of the simulated player's face width. Missing detections count as misses.

| Dim-room test | Previous | Updated |
| --- | ---: | ---: |
| Mouth located on the intended player | 161/180 | 171/180 |
| Dotted cap within one radius | 41/45 | 41/45 |
| Mean center error on detected caps, in cap radii | 0.62 | 0.33 |
| False cap readings on other scenes | 2/135 | 0/135 |
| Fitted handle direction within 15° | 37/90 | 47/90 |
| False fitted handles on empty scenes | 0/45 | 1/45 |

Bright-room counts were unchanged at 59/60 face matches, 15/15 caps and 20/30 fitted handles within 15°. These simulated stills test optical estimates only. A single reading cannot complete the countdown. Actual devices, lighting, motion and occlusion may produce different results.

## Camera framing

During a camera session the mirrored preview fills the browser viewport. The timer, stars and collectibles appear at the top. The brushing guide and pause control sit at the bottom. Tap the framing icon below sound to see the entire uncropped image, then tap it again to fill the screen. Switching to timer mode stops the camera and restores the larger 3D guide.

## Tracking, privacy and limitations

The app samples video at about 15 Hz at a 320-pixel analysis width. tracker.js finds small colored regions against a red background using typed arrays and connected components. follow.js tracks the brush over time instead of trusting single frames. Positions pass through a One Euro filter, which holds steady against jitter and still follows a real stroke. A cap that appears far from the brushing fist, or that jumps across the frame, is ignored unless it stays there. Movement is the smoothed pace of the brush in face widths per second. Face landmarks are smoothed the same way so headwear does not shimmer.

The pose model finds the fist nearest the mouth. While the dots are in view the tracker learns where the cap sits relative to that fist. When the dots turn away or are covered, the fist stands in and the ring turns dashed. This is a looser check than the dots: on the stand-in figure it credits ordinary strokes but misses about half of the small ones made with the hand directly in front of the mouth, and it did not credit a still hand. Starting a session still needs the dots in view once. If the face model loses a face behind hands and a brush, the head position from the pose model is used. Its sizing is calibrated on the stand-in figure only. The pose model runs every frame while the dots are hidden and about five times a second otherwise. Its speed on an iPad and its accuracy on real video are untested. If it fails to load, the cap alone is followed. [MediaPipe BlazeFace](https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite) supplies face landmarks locally. There is no Bluetooth connection. Headwear and position calibration require face detection. Static renders of the same model support browsers without WebGL2.

This is a habit coach. Similar objects, head motion, glare, dim light and obscured dots can affect results. Upper versus lower jaw and surface selection follow the prompts. Brush contact, pressure and cleanliness cannot be verified. A real brush and a range of devices still need testing.

Video frames and face positions stay in memory. The optional photo download is a separate file outside the app. Profile nicknames, preferences, rewards, offline entries and session results use localStorage. The multiplication question discourages casual access. Anyone who can solve it can use the dashboard. The previous PIN and salt are removed when migrating. There is no account recovery, server sync or analytics. Clearing site data removes all profiles. The coaching prompts are fixed MP3 files generated offline using Kokoro 82M v1.0 (af_heart, speed 1.02 for earlier coaching and 1.04 for new narration, kokoro-js 1.2.1, quantized ONNX). No speech API, microphone or runtime speech model is used. The original model is available at [Kokoro ONNX](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX). In Settings, choose **Hear the coach** to sample the voice with sound and guidance enabled.

## Verification

- `npm test` tests synthetic marker frames, position matching, challenge scoring, migration and missed sessions.
- After building, run `npm run preview -- --port 3000` and execute `node check.mjs` and `node visual.mjs` in another terminal. Set CHROME for a Chromium path other than /usr/bin/chromium, and TEST_URL for a different server. The first check exercises the static fallback, accelerated timer, hatching, reward layouts, companion selection, music preferences, simulated camera, progress and the parent gate. The second checks WebGL rendering, surface views, session layout and the parent report. Run `node wearables.mjs` for island names across zoom levels, shop art, simulated camera try-ons, purchases and the victory photo overlay. Run `node maps.mjs` for world navigation and gear checks and `node adventure.mjs` for an accelerated branching journey with parent edits, longer sessions, a simulated camera photo, downloads, shop purchases and reloads.
- Run `node treasure.mjs` to check the six gems, actual chest animation, coin and gear amounts, skip and automatic dismissal.
- Run `node legends.mjs` to test crystal release, pausing, rescue rewards, guardian equipment, the small-screen layout and progress imports by URL and paste.
- Run `node calibration.mjs` for live and prerecorded synthetic brush scans, guided practice, profile persistence, motion and countdown interruption. Face landmarks are simulated in this test. Set `SEED=207` when running `node lab.mjs` for the second benchmark.
- Run `node handsfree.mjs` to check audio decoding and playback, framing, countdown, cancellation and the ordinary-brush mirror with simulated video and face landmarks. Run `node lab.mjs` to test the actual renderer, both landmark modes, review and CSV downloads. Both scripts use the production build and the same CHROME and TEST_URL options.
- To regenerate the static guide, serve the current production build on localhost port 3000, run `node stills.mjs` and rebuild.
