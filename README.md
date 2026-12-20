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
workflow deploys from `main` on pushes and scheduled runs. Local builds
and commits do not publish anything.

## Walkthrough

- The courier flies once per tab. After it disappears, press the gold
  ship beside **AI Engineer** to replay its approach.
  **Pause** holds both the ship and the disk. The small moon next to
  the Tunis clock shows the current lunar phase.
- Press the black hole to open **Lens study**, select **Follow one flare** and drag the orbit to 180°.
  With the flare paused, change elevation from 6° to 82°. Compare 5.196
  and 5.197 in **Trace a ray**, or drag the incoming ray.
- Hover or focus a selected project to see its illustration. On phones the three illustrations appear alongside their titles. Open Audito to inspect each repository, QRail to highlight a station’s direct links or INSATivity to compare permissions by role.
- Use the [project index](http://127.0.0.1:4178/#directory) to browse ten other projects and the three case studies. The current filter stays selected when you return from a project in the same tab.
- All 13 project pages open their artwork in 3D. The centre button between the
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
  associated track. In the viewer, switching photographs changes the player.
  Closing it resumes the main score if it was playing.
- Search the course archive for a subject such as **réseaux**, **Python**
  or **operating systems**. The 43 semester entries come from local
  coursework. The links go to the two existing shared year folders.
  The index does not guarantee that any particular document is shared.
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

The photograph viewer loads the [Spotify iFrame API](https://developer.spotify.com/documentation/embeds/references/iframe-api)
only after a photograph or song is opened. If the browser blocks automatic
playback, use the embedded play button. Spotify controls preview availability.
A failed connection leaves a retry button and a direct track link.

## Evidence and limits

The ten project examples run locally. Their captions distinguish sample data
and design sketches from project results. No live insurance, voice analysis,
account, transport or music services run in the examples.

- The TCP read counts come from tests 2 and 3 in the networking coursework report. The two-line diagram gives a shorter illustration of stream boundaries.
- Lumen’s audio example uses the score cap and thresholds in the project’s verification engine. The input score is illustrative.
- The Campus Connect checkout contains a bike-sharing prototype branded CampusLoop. The page uses the project name for navigation and the prototype name in the text. Confirm that attribution before publication.
- DEVIFY covers the MVC design and initial scaffolding. Its example walks through a proposed comment flow.

- **Audito** shows the results from [the team's evaluation](https://github.com/KallelMohamedAmine/Audito/blob/HEAD/benchmark/results/2026-11-28T120552137462Z_unseen_all-modes/tables.md) of fourteen synthetic repositories. The illustration uses one glass layer per repository. The red layer is number seven, the hardened example that triggered an extra alert. Only the case study matrix and table present the measured results.
- **QRail** keeps all 50 stations and 70 connections from the [network fixture](https://github.com/nourchachia/QRail/tree/37ad42a815ce1c7baf0d23a37b6cda1084128914/data/network). The terrain is an illustration. The highlighted edges meet at Forest Station.
- **INSATivity** covers [club permissions in the PHP implementation](https://github.com/AbdelAziz-Mseddi/Web-Dev-Project/commit/49c4b27a41b24b4c03f1702e808596abe6ab341b) and [the Symfony rewrite](https://github.com/AbdelAziz-Mseddi/INSATivity-Symfony). The project year follows the February to May 2026 commit history. The courtyard is imagined.
- The [Rosette Nebula photograph by Alexpz23](https://commons.wikimedia.org/wiki/File:Rosette-nebula-true-colour.png) is [CC0](https://creativecommons.org/publicdomain/zero/1.0/). The motion is an artistic interpretation. A worker estimates four optical layers from the photograph, then draws the layers on moving meshes in WebGL 2 or uses a 2D fallback. Move the pointer over the nebula to shift the viewing angle. The button beside the credit pauses and resumes motion. Reduced motion starts with the static photograph. Both the Rosette and portrait fall back to the original photographs if the required canvas features are unavailable.

The first-person descriptions are proposed copy. Review employer examples
and sharing permissions before public use. Check that the fonts and public course links
are still cleared for distribution. The previous piano recording remains in
the local assets but the site no longer requests it.
The private biography stays outside this folder. The website includes the complete, unmodified indoor photograph. The crop in `components/Portrait.tsx` controls how it appears in the circular frame, hover window and engraving.

## Rebuild

The build uses Next.js 16.3.1 and the supplied lockfile. Run `npm ci`,
then `npm run build` to regenerate `out`. For local development use
`npm run dev -- --hostname 127.0.0.1`. The lockfile includes Three.js and its types. No service credentials are required. Start in `app/page.tsx` and
`app/transit.css`, `components/Projects.tsx` and `components/Contact.tsx`. The cover images are included. To regenerate them run `node tools/exhibits.cjs` after installing dependencies.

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
