# VOID — Parsa Solhjoo

A photography and visual design portfolio, rebuilt as a self-hosted static website.

## The new public portfolio

The seven pages visible from the header and footer share a new design system:

| Page | Address |
| --- | --- |
| Home | `/` |
| Gallery | `/gallary/` — original incoming address retained |
| My process | `/personal/` |
| About | `/about/` |
| Academic | `/academic/` |
| Contact | `/contact/` |
| 404 | `/404/` and `404.html` |

The supplied VOID skull identity is used in the header, footer, startup and mobile navigation. Favicon, home-screen icons and the 1200×630 social image use exports from the original reference sheet. A quiet, viewport-fixed dot matrix sits beneath the scrolling content. Dot pitch is 44px on desktop and 40px on phones, exactly twice the preceding 22px/20px pitch.

The design combines a black, white, and red opening screen; liquid-glass squircle navigation; paper-textured layouts; and a horizontal creative-process sequence. All photography is from the existing portfolio. The opening screen appears once per session and can be replayed from the footer. A small hidden collection makes the opening screen's invitation real.

The homepage is text-led, without portfolio photographs or a reel. The supplied skull sits in an interactive glass card: mouse tilt on desktop and gentle floating/tap motion on phones. Reduced-motion preferences disable the motion. Every visible page is available in English and Persian under `/fa/`, with a sliding language switch in the header and startup. Persian uses locally hosted, OFL-licensed Vazirmatn and right-to-left layouts. Glass controls use RGB edge displacement and chromatic separation with a clear centre; browsers without SVG backdrop filters retain clear specular glass.

The gallery has 40 unique photographs, category filters, an accessible lightbox, arrow-key navigation, and swipe support. One duplicate and a misspelled category have been corrected. Contact actions use the existing published contact details. Academic template text and placeholder links have been removed, and the content is grouped into readable sections.

Process photographs open at full resolution in the lightbox, with arrow keys and swipe navigation.

Desktop wheel scrolling on fine-pointer devices uses locally hosted Lenis 1.3.29, synchronized with GSAP. Phones and tablets use native scrolling without a Lenis instance; reduced-motion preferences disable interpolation. Open dialogs pause page scrolling, and process arrows use the same scroll controller.

Scrolling down through the process section drives a pinned horizontal sequence on desktop and portrait phones. Compact phone cards fit beneath the header; after the last card, normal vertical scrolling resumes. Persian proceeds right to left. Short landscape viewports and reduced-motion users get native horizontal momentum scrolling with proximity snapping, keyboard and previous/next controls. Touch gestures stay entirely with the browser; only mouse dragging has custom pointer handling. Arrow controls target the same card centres as CSS snapping, and counters use the nearest visible card. Persian chapters run right to left on both native and pinned layouts, with matching arrows, keyboard direction and progress origin. The 404 page retains an optional game, with keyboard input limited to its focused board.

## Build, preview, and check

Requires Node.js 20 or later. No dependency installation is needed.

```sh
npm run build
npm start
npm run check
```

Preview: http://127.0.0.1:4173

Source content and design live in `site/`. `scripts/build.mjs` generates the fourteen public pages (seven in each language), shared CSS/JS, and gallery data. All fonts, scripts, and images are self-hosted. GSAP and ScrollTrigger are vendored under `assets/vendor/gsap/`, with their original license headers retained.

## Original migration and other pages

The repository also retains the original published Framer migration: 34 English pages and 703 original asset/data files. Unlisted shop, scan, project-detail, and other pages are outside the redesign. Their original assets are protected by checksums in `docs/asset-manifest.json`.

The separate `voidbyparsa/scan` Pages project controls `/scan/`; the independent migrated entry is also available at [scan.html](https://voidbyparsa.github.io/scan.html). The separate repository requires additional write access to switch its old entry. The original shop's checkout remains unconfigured.

GitHub Pages serves the repository root. `.nojekyll` preserves asset paths. The site does not synchronize with later changes in Framer.

See `site/DESIGN.md` and `docs/REDESIGN-REVIEW.md` for direction, references, changes, and verification status.


The opening screen now uses bundled Archivo Black for English and a heavy Persian display treatment, with staggered zigzag lines. The tools list includes TouchDesigner and Framer in both languages.

The initial page markup paints the startup background before styles and animation scripts load. The homepage skull opens a fullscreen CSS 3D scene with orbiting rings, projected particles, pointer/drag interaction, and a reduced-motion fallback. A fixed difference-blended dot layer maintains contrast across light sections and the dark footer.

The fullscreen secret uses a safe-area-aware phone layout, a landscape arrangement, touch trails, expanding pulse rings and a bounded particle burst. The discovery message and contact link are translated into Persian. Interaction inspiration: Bruno Simon’s mobile controls (https://www.bruno-simon.com/) and Codrops Interactive Particles (https://tympanus.net/Tutorials/InteractiveParticles/).

The home skull now launches an original Galaxia-inspired arcade shooter. Tap the skull inside its fullscreen scene (or use Launch), drag to steer on touchscreens, or use A/D and arrow keys. Shooting is automatic; P/Space pauses when the canvas has focus. Three lives, diving formations, escalating waves, boss waves and temporary twin fire are included. Best scores are saved locally in the browser. After a run, WhatsApp opens a draft containing “the void is nigh”, the best score and the run score; the player chooses whether to send it. No server leaderboard is used. Run `node scripts/test-shooter.mjs` for the deterministic simulation checks.

The secret entrance now unfolds in three stages: dark plum ink grows in an organic shape from beneath the tapped home logo for 2.9 seconds; the original card glides to the viewport centre; then the scene, message and launch controls appear. Input stays locked until the reveal is complete. Escape cancels the takeover cleanly, and reduced-motion preferences skip the takeover. Desktop, 390px phone and 320×568 Persian layouts were visually checked, along with launching the arcade after the reveal.

The entrance now uses a nine-second, near-black fungal takeover with branching paths attached to actual page components and a material coating that consumes the logo card. The artwork tilts inside a stable button hit area to keep mouse and phone input reliable. See `docs/FUNGAL-ENTRANCE.md` for the texture asset, generation prompt and validation details.
