# Oregon Fish Forecast: brand spec

The supplied fish and river artwork anchors a forest-ink field almanac: big serif headlines, mono numbers for anything that came from a source, quiet paper sections and deep forest panels. The live tokens are in `v2/assets/site.css` (`:root`); this file records them and the rules for using them.

## Source of the palette

The forest ink is the most frequent opaque color in `assets/weather-fish.webp`, RGB (2, 57, 38), converted to OKLCH. The river blues and the sun yellow come from the river illustration. Typography and composition are design decisions for this site; no existing site layout is reproduced.

## Tokens (current site)

```css
:root {
  /* Surfaces */
  --paper: oklch(97.4% 0.012 95);      /* page */
  --paper-2: oklch(93.6% 0.018 95);    /* alternate section, chips */
  --paper-3: oklch(89% 0.022 95);      /* tracks, old-report chips */
  --forest: oklch(30.56% 0.0641 163.5); /* dark panels: counts, method principles, the wire, the access card */
  --ink-deep: oklch(21% 0.045 166);    /* water-page hero, footer; dark text on light chips and sun buttons */

  /* Text and lines */
  --ink: oklch(30.56% 0.0641 163.5);   /* headings, links and borders on paper; inverted buttons */
  --text: oklch(24% 0.04 163);
  --muted: oklch(46% 0.03 165);
  --on-ink: oklch(95% 0.02 120);       /* text on forest and ink-deep */
  --on-ink-muted: oklch(78% 0.035 150);
  --line: color-mix(in oklch, var(--ink) 16%, transparent);
  --line-ink: color-mix(in oklch, var(--on-ink) 18%, transparent);

  /* Accents */
  --river: oklch(60% 0.15 245);        /* score bars, wire dots */
  --river-deep: oklch(42% 0.16 262);   /* italic accent words on paper */
  --sun: oklch(91% 0.18 103);          /* accents and buttons on forest */
  --sun-deep: oklch(80% 0.17 92);      /* focus ring */
  --sun-bright: oklch(94% 0.16 103);   /* hover on sun buttons */
  --good: oklch(90% 0.08 150);         /* score chips, fresh-report chips */
  --stock: oklch(70% 0.09 150);        /* recent-stocking swatch */
  --alert: oklch(58% 0.17 45);
  --alert-ink: oklch(49% 0.15 42);

  /* Type */
  --display: 'Fraunces', Georgia, 'Times New Roman', serif;
  --sans: 'Instrument Sans', 'Segoe UI', 'Helvetica Neue', sans-serif;
  --mono: 'JetBrains Mono', Consolas, monospace;
}
```

### Dark mode

Under `prefers-color-scheme: dark` the paper turns to deep forest and the ink to a pale green, so everything written against `--paper` and `--ink` follows:

```css
--paper: oklch(17.5% 0.022 165);  --paper-2: oklch(21% 0.026 165);  --paper-3: oklch(27% 0.03 165);
--text: oklch(92% 0.018 120);     --ink: oklch(91% 0.045 145);       --muted: oklch(76% 0.03 155);
--river-deep: oklch(77% 0.11 255); --alert-ink: oklch(80% 0.12 55);
```

`--forest`, `--ink-deep`, `--on-ink`, the sun yellows and `--good` do not change, so dark panels stay dark, and score chips and sun buttons stay light with dark text.

## Rules

- Use a token for every color. A dark panel uses `--forest` (never `--ink`, which turns light in dark mode); text on it uses `--on-ink`.
- Fraunces for headlines and water names; Instrument Sans for reading; JetBrains Mono for every number or date that came from a source.
- Preserve the actual fish mark and the full river illustration at their original ratio; never present the illustration as a picture of a specific listed water. The header and favicon use `weather-fish-mark.webp`, a 174 × 84 copy of the fish mark resized for small display.
- Bright illustration colors stay in the artwork and in small accents (score bars, the sun on forest).
- Keep the water and its reach together everywhere a water is named.

## Classic site

The earlier design in `classic/` keeps its own tokens in `assets/site.css`: a cool off-white background (`oklch(98% 0.004 240)`), the same forest ink, Georgia headings and a Segoe UI / Helvetica Neue body, with the comparison table as the main utility.

## Asset provenance

Both original WebP files are user-supplied brand references, not newly sourced location photographs. Intrinsic dimensions: weather-fish.webp 720 × 348; river-country-landscape.webp 1280 × 683. `weather-fish-mark.webp` is a resized copy of weather-fish.webp (174 × 84), with no other change.
