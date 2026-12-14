# Project memory

## Product intent & audience

- **CTRL+Z Earth**: interactive educational/exhibition app letting users ("judges") virtually undo history-defining inventions and see an alternate 2026. Built for quick evaluation — 1-click navigation, pre-loaded dataset, zero-setup demo.
- Audience: hackathon/exhibition judges exploring cause-and-effect of technology on modern civilization.
- Pure client-side SPA; hardcoded dataset (`src/data/inventions.ts`), no database or backend.
- Dataset now **33 inventions across 5 eras** (Ancient, Medieval, Industrial, Modern, Digital), from the Wheel/Writing (c. 3500 BC Uruk) to the Smartphone (2007 Cupertino). Recent additions: Telescope, Anesthesia, Telephone, Radio, Assembly Line, Contraceptive Pill, LED; Haber-Bosch restored after being dropped in a prior expansion.

## Brand personality & voice

- Playful-but-premium "alternate history lab" tone: dramatic verbs (UNDO, RESTORE, SIMULATE), uppercase action labels, punchy summaries.
- Vivid, historically grounded microcopy; each invention framed by how it shaped 2026. Era-aware framing — undoing Industrial-era tech (Steam Engine, Power Grid) has far larger narrative impact than Digital-era items.

## Visual design & UX direction

- Full-screen 3D globe hero (react-globe.gl) with night-Earth texture, glowing cyan atmosphere, slow auto-rotation that halts on interaction/selection. Textures load from public CDN.
- Glassmorphic overlays: top search bar with live dropdown + era filter chips (All/Ancient/Medieval/Industrial/Modern/Digital) + quick-jump pills filtered by era (cyan dot = intact, crimson = undone). Globe pins and pulse rings follow the active era filter.
- Left inspector card (`top-32 left-6 w-96`, close X) with era badge and human-friendly dates ("c. 3500 BC" — no negative years).
- Color semantics: cyan = intact/select, crimson/rose = undone, emerald = positive deltas, coral/amber = negative deltas, slate = "0% — Unchanged", amber = active undo counter.
- Stats viz: zero-dependency horizontal diverging bar chart in Tailwind — clamped -100..+100 sums across 6 metrics. Bars **animate from zero to final value** with easing, staggered per metric so the chart plays as a wave; percentage labels count up in sync. Animation replays on report open and whenever the undone set changes. Label handling keeps tiny bars readable; era-undo scenarios produce much larger swings by design.
- Icons: lucide-react. Glow/pulse on active states (CTA pulse when ≥1 undone; expanding pulse rings on undone pins).
- Camera: fly-to on selection; Reset View restores camera; Reset All clears undos.

## Decisions, constraints & rationale

- Vite + React, `@/` path alias, Tailwind only — no extra UI/chart libraries; chart hand-built with divs, animation done with CSS transitions + timed count-up state (no animation library).
- react-globe.gl quirks handled: `onGlobeReady` takes no arg, no `initialCoordinates` prop — controls configured via effects; globe ref passed as plain mutable prop, not forwarded.
- Era filter state lives in `App.tsx`, passed down as filtered data; declaration order in TSX matters (no use-before-declare).
- Each invention: coords, era, year (can be negative BC), domain, statsDelta (6 metrics), replacement tech, trade-offs, unaffected domains. Unaffected list computed dynamically from undone set for selective impact.
- CTA disabled/muted at 0 undos; report modal (`ImpactReportModal`, `max-w-4xl`) opens from Simulate or per-card graph shortcut.
- Build + typecheck pass clean after latest expansion.

## Open questions & assumptions

- CDN texture dependency: offline demo would lose Earth imagery — no local fallback yet.
- statsDelta values are narrative/illustrative, not sourced data; clamping at ±100 is arbitrary.
- Dataset schema held up through 33 items, but era-filter UX and search relevance untested with user feedback; quick-jump pill row likely needs a scrollable area as the list grows.
- Ideas surfaced but not built: "Randomize scenario"/preset-undo button for judges in a hurry.