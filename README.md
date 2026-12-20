# AbdelAziz Mseddi · Observatory, Zizou edition

This portfolio uses Next.js to build a static site. It includes the project
case studies, the course archive and the assets for the interactive illustrations.

## Run the preview

From a fresh checkout with Node.js 22, install the locked dependencies,
build the site and serve the export on the loopback interface.

```sh
npm ci
npm run build
python3 -m http.server 4178 --bind 127.0.0.1 --directory out
```

Open [the engraving](http://127.0.0.1:4178/#about) or [the moving Rosette](http://127.0.0.1:4178/#contact). Use Ctrl+C to stop the server.
The site uses root-relative URLs and needs HTTP. Rebuild after editing
the source to refresh the static preview. The existing GitHub Pages
workflow deploys only from `main`, on pushes or manual runs. Local builds
and commits do not publish anything. The public URL for share cards,
canonical links and the sitemap is `https://abdelaziz-mseddi.github.io/`.
If the domain changes, update `lib/metadata.ts` and `tools/check-export.mjs` together.

## Walkthrough

- The courier flies once per tab. After it disappears, press the gold
  ship beside the part-time role to replay its approach.
  **Pause** holds both the ship and the disk. The small moon next to
  the Tunis clock shows the current lunar phase.
- Press the black hole to open **Lens study**, select **Follow one flare** and drag the orbit to 180°.
  With the flare paused, change elevation from 6° to 82°. Compare 5.196
  and 5.197 in **Trace a ray**, or drag the incoming ray.
- Hover or focus a selected project to see its illustration. On phones the three illustrations appear alongside their titles. Open Audito to compare two versions of Souk Express, QRail to delay an express or INSATivity to follow a workshop from submission to feedback and compare editing permissions.
- Use the [project index](http://127.0.0.1:4178/#directory) to browse ten other projects and the three case studies. The current filter stays selected when you return from a project without reloading. The next page follows the same filter within the group you opened. Selected work has its own three-study sequence.
- Choose **Explore in 3D** on any of the 13 project pages. The centre button between the
  arrows pauses or starts the slow turn. Drag and release to let the model
  coast, or hold it still before lifting your finger to keep the angle.
  Scroll or pinch to zoom and Shift-drag to pan. Zooming above 100% pauses
  automatic rotation until you restart it. The arrow keys rotate, plus and
  minus zoom, and Home resets the camera. **About this model** pauses the
  turn and explains a detail of the artwork. Escape dismisses the note and
  restores the previous rotation setting. Choose **Print** for the original
  illustration or press Escape again to return to the project.
- The portrait uses curved hatching and a hand-traced silhouette. The Zizou lettering is an original illustration. Hover
  to reveal a small area, or press it to switch to the photograph.
  Each of the four engineering notes gives a different example.
- The book covers link to the two original year folders. The filmstrip
  changes the photograph and song. Use the arrows, swipe the picture or
  choose a thumbnail. Open a photograph or press its song title to hear the
  associated track. The grooves turn around the release cover while the song
  plays. The tonearm and amber progress strip follow Spotify’s playback position.
  The bar heights are illustrative.
- When a song or preview finishes, the viewer dissolves into the next photograph
  and requests its song. The last photograph leads back to the first. Pause to
  hold the current photograph or browse silently. Play resumes the slideshow.
  Reduced motion skips the dissolve and rotation. Closing the viewer restores
  the main score if it was playing.
- Search the course archive for a subject such as **réseaux**, **Python**
  or **operating systems**. The 43 semester entries come from local
  coursework. The two books open the shared year folders. The archive
  links to the 42 individual course folders identified in the shared
  semester listings. Java stays in the index with access through the year
  folder. Contents and sharing permissions can change.
- Use **Copy email** to copy the address. When the browser blocks clipboard access, the site selects the address for manual copying.
- Hover over AM or focus it with Tab to watch its strokes form ZIZOU.
  On touchscreens, press and hold the mark. Keep holding for 1.3 seconds to reach
  full charge. Try Ctrl+K or ⌘K and type `help` for
  the terminal commands. Use `fly` for a replay hint or `kenz` to see
  your progress through the six hidden glyphs.

## Sound

The header sound button starts **Last Light**, an original two-minute piece
in 6/8 named after the coast road photograph. A five-note piano phrase
returns over a pipe organ before the piano takes the last few bars alone.
Sound is off by default. The browser remembers the listener’s choice when
storage is available.

The site plays a local MP3. Only the optional score renderer needs Python,
FFmpeg and the [Versilian Community Sample Library](https://github.com/sgossner/VCSL/tree/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e)
(CC0). To render the track again, install NumPy, SciPy and SoundFile in a
Python 3.12 environment and run `python tools/last_light.py /tmp/last-light`
from the repository root. The first render downloads and caches individual
Kawai, Steinway B and pipe organ notes. The renderer writes the master WAV
to the scratch directory and replaces `public/audio/last-light.mp3`.

Each record uses the public thumbnail URL from Spotify oEmbed for the linked
track. If a cover is unavailable, the record still has a plain center label.
The photograph viewer loads the [Spotify iFrame API](https://developer.spotify.com/documentation/embeds/references/iframe-api)
only after a photograph or song is opened. The hidden embed supplies audio
and the viewer supplies the controls. Opening requests playback as soon as
the controller is ready. If autoplay is blocked, press the play button beside
the track. Spotify controls preview availability. After twelve seconds without
a ready event the viewer offers a retry. Each photograph also links to the
track on Spotify. The main score fades out on open and returns on close if
the listener had it enabled.

## Evidence and limits

All thirteen project examples run locally. Their captions distinguish sample data
and design sketches from project results. No live insurance, voice analysis,
account, transport or music services run in the examples.

- The recorded TCP service intervals start eight seconds apart and run for a minute each in test 5a. The three-service example is from test 5b. Read counts come from tests 2 and 3 of the same report. The two-line diagram illustrates stream boundaries.
- LOGZ FRAUDEC applies the project’s 70/30 score weighting and 50/80 risk thresholds to two example inputs. The clock comparison is a separate illustration.
- DriveGuardAI uses the React dashboard’s five demo values and 70/85 thresholds. The visitor supplies the next score. The speed trace is a separate example.
- Tutoring Manager uses a one-hour default and an optional payment reference. The screen illustrates a booking without contacting the API.
- Pharmacy shows the two fields in the supplier report, delays and cancellations. The five orders are fictional.
- Lumen’s audio example uses the score cap and thresholds in the project’s verification engine. The input score is illustrative.
- The Campus Connect checkout contains a bike-sharing prototype branded CampusLoop. The 2026 dock example describes the team prototype. CyclO is a separate implementation. Its fixture checks cover 90 bikes, four stations and 13 completed trips.
- DEVIFY’s UML activity diagram ranks available reviewers by weighted inverse workload, rating, points and badge count. The sample uses three fictional reviewers with positive workloads, varying the weight on inverse workload and holding points and badges equal. It omits the constant terms from the displayed scores.

- **Audito** opens with the team's Souk Express demo. The dial reproduces the two recorded audit snapshots. The original scored 57% with 19 open findings (3 critical, 4 high and 12 medium). The revised shop scored 100% for the 14 in-scope controls and closed all 19 findings. This describes a fictional shop and a limited readiness score. The separate matrix shows the results from [the team's evaluation](https://github.com/KallelMohamedAmine/Audito/blob/HEAD/benchmark/results/2026-11-28T120552137462Z_unseen_all-modes/tables.md) of fourteen synthetic repositories. The illustration uses one glass layer per repository. The red layer is number seven, the hardened example that triggered an extra alert. The team fixed the one-time job classification after the frozen run in commit `1e641d0`. The published results still include the original false alarm.
- **QRail** keeps all 50 stations and 70 connections from the [network fixture](https://github.com/nourchachia/QRail/tree/37ad42a815ce1c7baf0d23a37b6cda1084128914/data/network). The prototype compares three responses with waiting across 40 simulated minutes. The LSTM encoder, training utilities and eight-output classifier are distinct contributions. The terrain is an illustration. The station explorer starts at Forest Station. The dispatch replay uses three weekend services from the same revision of `timetable.json`. It applies a five-minute transfer rule at North Terminal to EXP_015, LOCAL_025 and HALT_012. The delays, hold policy and interpolation are illustrative. The browser does not run the trained models.
- **INSATivity** follows a fictional workshop through submission, approval, review and feedback based on the [club dashboard](https://github.com/AbdelAziz-Mseddi/Web-Dev-Project/commit/c975e3eb5e03ddf2b4fda05d73faf6a1f27b4906). The separate example covers [club permissions in the PHP implementation](https://github.com/AbdelAziz-Mseddi/Web-Dev-Project/commit/49c4b27a41b24b4c03f1702e808596abe6ab341b) and [the Symfony rewrite](https://github.com/AbdelAziz-Mseddi/INSATivity-Symfony). The project year follows the February to May 2026 commit history. The courtyard is imagined.
- The [Rosette Nebula photograph by Alexpz23](https://commons.wikimedia.org/wiki/File:Rosette-nebula-true-colour.png) is [CC0](https://creativecommons.org/publicdomain/zero/1.0/). The motion is an artistic interpretation. A worker estimates four optical layers from the photograph, then draws the layers on moving meshes in WebGL 2 or uses a 2D fallback. Move the pointer over the nebula to shift the viewing angle. The button beside the credit pauses and resumes motion. Reduced motion starts with the static photograph. Without canvas support, the Rosette uses its still photograph and the portrait uses the circular crop.

## Publication checks

Run the same checks as the Pages workflow with Node.js 22 after `npm ci`.

```sh
npm run lint -- --max-warnings=0
node --experimental-strip-types tools/rotation.test.mjs
npm run build
node tools/check-export.mjs
```

With Playwright and Chromium available, run `node tools/smoke.cjs` after
the build to exercise project navigation, all thirteen demos and search. This optional
check serves the content directly from the exported files in an isolated
browser, with external requests blocked.

The export check covers page links, anchors, share images, canonical URLs,
indexing and excluded assets. Serve or upload the fresh `out` directory as
a complete replacement so retired images and chunks cannot linger.

Keep the source photograph and private biography outside the site. The
engraving uses only the registered circular crop in `components/portrait.webp`.
For the same source photo, regenerate it with `node tools/portrait.mjs /path/to/photo.jpg`.
A different portrait requires a new crop and silhouette. Before publishing,
review first-person claims and sharing rights, and publish the reviewed tree
through a squash so old local snapshots stay private. Font licenses ship
alongside the font files in `public/type`.

## Rebuild

The build uses Next.js 16.3.1 and the supplied lockfile. Run `npm ci`,
then `npm run build` to regenerate `out`. For local development use
`npm run dev -- --hostname 127.0.0.1`. The lockfile includes Three.js and its types. No service credentials are required. Start in `app/page.tsx` and
`app/transit.css`, `components/Projects.tsx` and `components/Contact.tsx`. The cover images are included. To regenerate them run `node tools/exhibits.cjs` after installing dependencies.
Run `node tools/previews.mjs` to create the 384px and 880px homepage images.
Run `node tools/share.cjs` to refresh the 1200 × 630 social cards. The latter
uses Playwright and Chromium as optional local tooling. Generated assets
are checked in so ordinary builds need neither a browser nor the photo source.

### Project illustrations

The ten full-size illustrations are in `public/plates`. Each is loaded on
its own project page. Rebuild the set with `node tools/folios.cjs` or just
one with `node tools/folios.cjs lumen`. The generator uses a deterministic
seed per project, independent of the drawing order. Keep the tracing paths in
`components/folios/Plate.tsx` aligned to the 800 × 640 drawing coordinates.

The 3D models in `components/models` are built from geometry at runtime.
Opening a project’s illustration loads the WebGL renderer and builds only the
selected scene. A full turn takes 56 seconds. Automatic rotation resumes
three seconds after a drag, easing in along the last horizontal flick.
Reduced motion starts the viewer still and disables inertia. The viewer stops
rendering in a hidden tab. A missing or lost WebGL 2 context leaves the
original zoomable print available.

## Lens study

The courier banks around the ring, then accelerates inward. The nose pulls
ahead of the engines and the wings narrow as the ship falls into shadow.
When the ship disappears, a narrow crest and a dimmer wake travel outward
through the disk for 1.8 seconds. Both images of the plasma show the same
wave. The flight and ripple are illustrative and independent of the numerical
light study. They pause while the study is open or the scene is out of view.
Reduced motion disables both.

The five WebPs were generated locally. Light bending and
asymmetric illumination were studied against [NASA Goddard’s visualization](https://science.nasa.gov/svs/black-hole-accretion-disk-visualization/).
In units G = c = M = 1, a null ray obeys u'' = 3u² − u, u = 1/r.
The renderer precomputes inverse radius by impact parameter and angle.
It samples crossings of a thin disk, with procedural filaments, approximate
brightness falloff and a deliberately emphasized ring. The bloom, emission,
color, motion and Doppler weighting are illustrative.
The interactive SVG uses finer steps and the same equation. Motion follows
[the reduced-motion preference](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion).

The live layer in `public/accretion.js` computes disk intersections once
per view. A worker moves filaments at different rates for each radius
and recombines them over the still. The blue tracer uses the same
projection. The worker pauses when the disk leaves the viewport or the
tab is hidden. Without OffscreenCanvas, the five static views and the
SVG ray tracer remain available. No remote rendering service is used.

To regenerate the stills on Linux with g++ and ImageMagick, run these
commands before rebuilding the web export.

```sh
g++ -O3 -ffast-math -fopenmp -std=c++17 tools/orbit.cpp -o orbit-render
for angle in 6 15 29 52 82; do
  ./orbit-render 2560 "$angle" | convert ppm:- -quality 91 "public/orbit-$angle.webp"
done
```
