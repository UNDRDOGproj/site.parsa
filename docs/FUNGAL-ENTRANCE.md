# Fungal secret-level entrance

Tapping the home skull starts nine seconds of near-black purple growth. Branches reach the actual header, navigation, text bounds and buttons, then colonies spread over their surfaces. A separate coating grows over the original logo card and travels with it to the centre. The secret scene is revealed after the card is consumed.

The home button has a stable, flat interaction plane. Its glass artwork tilts inside it, with pointer events disabled on the artwork. This keeps Chrome's transformed artwork and backdrop layers out of the button's hit testing. Escape cancels the takeover and restores the card. Reduced motion skips the animated takeover.

The browser renderer caps the detailed growth at 30 frames per second, with cached material canvases and bounded branching paths. The JPEG material is about 314 KB and preloads only on the home pages.

## Material asset

- Project asset: `assets/void-ui/fungal-material.jpg`.
- Created with the built-in ImageGen tool, then exported as a JPEG for the website. The original logo artwork was not modified.
- Final generation prompt:

> Create a single photorealistic horror fungal growth material texture for a website transition. Square, edge-to-edge macro material, no text, no objects, no characters, no eyes, no skull, no logo. Extremely dark almost-black aubergine purple palette, like #09060d and #160b1c with restrained bruised plum highlights. Realistic dense mycelium network: fine branching hyphae and rhizomorph roots, microscopic hairy mold fibers, organic pitted crust and tiny wet spore nodules. Unsettling biological contamination, Alien-like natural fungus but grounded in real macro photography. Raking low light gives embossed tactile ridges, moist specular glints on some filaments, deep black crevices. Fine detailed texture across the whole image, no central subject, no border, no gradient background, suitable for a seamlessly blending full-screen material. Subtle low contrast, predominantly black with barely visible dark violet structure. Cinematic realistic fungal infection surface, not illustration, not cartoon, not neon, not gore.

## Validation

Visual checks covered English and Persian, desktop and 390px phone layouts, the material spreading over page components and the card, single-click activation, repeated activation, Escape cancellation and launching the shooter after the reveal. No browser errors appeared in the final fresh-tab checks. The existing bilingual-page/asset checks and deterministic shooter checks passed.
