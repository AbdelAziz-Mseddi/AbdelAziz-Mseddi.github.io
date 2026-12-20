# Observatory Easter eggs

## Current preview

- The courier flies once when the black hole first comes into view.
  Session storage remembers the flight across reloads in the same tab.
  With storage blocked, a full reload resets that memory. The gold ship
  beside the part-time role is the only replay control. It resumes a paused
  flight and ignores presses during motion. The terminal command `fly`
  gives a hint. Reduced motion grounds the courier.
- Hold the AM mark for 1.3 seconds with a pointer, Enter or Space to charge it.
  The signature morphs into ZIZOU on hover, focus or hold, accompanied by
  a passing glint and crescent. A short press still takes you home.
- The moon beside the Tunis clock and the `moon` command use the same phase.
- Open the terminal with Ctrl+K, ⌘K, the tilde key, the footer control or
  the terminal symbol in the wide header. Type `help` for the command list.
- Each of six glyphs on project pages lights a star in the AM constellation.
  The last star reveals the Kenz link. Its page offers a six-note variation
  on Last Light. Playback is opt-in and temporarily pauses the main score.
  When storage is blocked, progress lasts until the page reloads.
- After collecting all six, type `plan-sequence` to start or cut a take.
  The timecode continues from featured projects or the index into a project
  and back. The title and caption move together on supporting browsers.
  After unlock, keyboard focus reveals the single-take control in the footer.

## Original build spec

The following notes record the original `feat/easter-eggs` design.
For the current triggers and placement, use the preview notes above.

### Original rules

1. **Original assets only.** No stills, sprites, logos, wordmarks, character
   art, or theme music from any show, film, or artist. Reference technique,
   language, and structure — never copy assets. If an implementation needs a
   downloaded image of someone else's IP, it is the wrong implementation.
2. **One egg fires unprompted.** The flyby, on 45s idle or once per session at
   random. Everything else waits for explicit input.
3. **Nothing blocks reading.** No layout shift, no modal, no input capture, no
   delay before content is usable.
4. `prefers-reduced-motion: reduce` disables all motion eggs. Non-negotiable.
5. All eggs off in the print / resume view. (View doesn't exist yet — coming
   later; the rule is written down now so nobody forgets to gate it then.)
6. Tone: intense and driven, delivered understated. Restraint is the brief. No
   confetti, no scroll-jacking, no custom cursor, no typewriter hero.

### Decisions made 2026-08-15

- Kenz (#4) needs somewhere to put six glyphs. Two variants were built side
  by side to decide, each in its own worktree — `feat/easter-eggs-pages`
  (real per-project detail pages) vs. `feat/easter-eggs-nopages` (glyphs
  redistributed across existing single-page sections). **Decided: pages.**
  The pages variant merged back into this branch (`feat/easter-eggs`), which
  is now the active line of development; `feat/easter-eggs-nopages` is
  retired. Real per-project detail pages also picked up a "what I shipped"
  section — commit counts/line stats and hand-written highlights pulled
  from actual `gh api` commit history, author-filtered on team repos.
  Two projects (Campus-Connect, Lumen) deliberately have no such section:
  their git history doesn't back an honest "what I did" claim (see commit
  427e276 for the reasoning).
- Single-take mode (#3) shipped scoped down from the original "scroll-driven
  camera pan" idea: the site's sections were already anchor-scroll with no
  cuts, so the only real route changes are Work grid → project page and
  back. Uses the View Transitions API where supported (`navigateWithTransition`
  in `lib/eggs/navigateWithTransition.ts`), falls back to a manual opacity
  crossfade otherwise, and skips straight to a plain nav under
  prefers-reduced-motion. Gated behind Kenz completion per its own spec
  entry — locked until all 6 glyphs are found, toggled via `plan-sequence`
  in the terminal or an unmarked mark in the footer.
- `content/projects.json` is live on `main` as of this branch's base commit
  — lanes, tiers, session order, real repo links (several TODOs turned out
  to be private repos and were left unlinked rather than guessed).
- All six eggs (#1–#6) are now built on `feat/easter-eggs`, which absorbed
  the winning Kenz-pages variant and is the sole active branch. Remaining
  from the original spec: the print/résumé view (rule 5), explicitly
  deferred by request.

### Build order

Ship 1 and 2 first — they are self-contained and cheap. 3 is the substantial
one. 4+ only after the site is live.

### 1. Flyby
Trigger: ambient, every 12-24s at random, or `fly` in the terminal.
Behaviour: original craft silhouette (SVG, ~78x30, drawn from scratch —
NOT a recognizable ship from any franchise) crosses the viewport once, left to
right, ~1.8-2.6s, ease-in-out, thin contrail fading behind it. Up to 3 in the
air at once, each with its own gradient ids. Rendered above content,
pointer-events: none.
Done: fires once, cleans up, never reflows layout.

### 2. Charge
Trigger: press-and-hold on the name in the header.
Behaviour: accent glow intensifies over ~1.3s, numeric readout climbs, decays
on release. At max, a single mono line appears: `// limit exceeded`.
Done: no audio, no screen shake, decays cleanly on mouseleave and touchend.

### 3. Single-take mode
Trigger: `plan-sequence` in the terminal, or an unmarked mark in the footer.
Behaviour: navigation stops cutting, and the camera says so.

A viewfinder appears bottom-left: a red REC dot, a timecode running at 24fps
(HH:MM:SS:FF, film rate not video's 30), and the take number. The clock
deliberately survives navigation - moving from the work index to a project
page and back does not reset it, because in this mode that move is not a cut
but the same shot continuing, and the running timecode is the proof. Cutting
and rolling again starts take 2.

The navigation itself is a match cut rather than a crossfade. The session
number and title carry paired `view-transition-name` values on both the index
row and the project page, so the browser animates those two elements between
their old and new positions instead of dissolving the whole document. The
camera stays on the subject through the move.

Falls back to a manual opacity crossfade where View Transitions are
unsupported, and to plain navigation with no HUD animation under
prefers-reduced-motion.
Reference: sequence-shot direction. Homage to technique, zero assets involved.
Done: every section reachable in the mode, no dropped frames on mid-range
hardware, exits back to normal navigation cleanly.

### 4. Kenz
Trigger: six unmarked glyphs across project pages, findable but not signposted.
Behaviour: collecting all six unlocks single-take mode permanently and reveals
a hidden page. Progress persists per visitor. `kenz` in the terminal shows
count found, never locations.
Done: no glyph sits on a critical UI target.

### 5. Terminal
Trigger: `~` or Ctrl+K.
Commands: `fly`, `kenz`, `plan-sequence`, `moon`, `powerlevel`, `whoami`,
`help`, `exit`. Unknown input returns a dry one-line error in first-person
voice. Keyboard dismissable, focus-trapped while open, restores focus on close.

### 6. Moon
Live lunar phase, rendered from the current date, small, in a corner. Palette
warms subtly during Ramadan. Computed client-side — no API dependency.

### 7. Deferred
- Metronome tick on the "intense" lane toggle, drifting slightly off tempo.
- Loading spinner shaped like a spinning top that wobbles but never falls.
- Footer `// currently:` line pulling recently-played from the Spotify API.
  Metadata only. Never lyrics.
