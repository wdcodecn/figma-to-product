---
name: figma-to-product
description: Convert Figma designs into polished frontend projects using Figma Desktop MCP as the source of truth. Use when a user provides a Figma link/node or asks to turn Figma UI into a runnable React/Vite/web project, localize and rename generated assets, split generated TSX into maintainable components, preserve Figma structure, add nav/hash scrolling, carousels, tabs, section reveal animations, reusable UI components, visual fixes, and lint/build/browser verification.
---

# Figma Desktop UI To Product Frontend

## Prime Directive

Use Figma Desktop MCP as the primary source of truth whenever a Figma file, link, node id, or generated Figma project is involved.

Do not rely only on screenshots, visual guessing, or already-generated code when the exact Figma node can be fetched. Screenshots are secondary QA evidence, especially for retina sizing and visual regressions.

## Workflow

1. Fetch the relevant Figma node/component through Figma Desktop MCP.
2. Generate or inspect the React/TSX and asset output from the Figma source.
3. Preserve visual fidelity first. Avoid restyling during initial cleanup.
4. Split generated TSX by top-level Figma sections, preserving order.
5. Keep useful `data-node-id` and `data-name` attributes for later mapping.
6. Localize all remote or localhost Figma assets into the project.
7. Create one readable asset export module, then update component imports.
8. Use scripts for bulk asset rename and import rewrite; avoid hand-editing dozens of paths.
9. Extract only repeated, stable UI patterns into reusable components.
10. Add product interactions with state-driven behavior.
11. Add animation progressively: page load, section reveal, then section-specific stagger.
12. Validate with lint/build and browser interaction checks.

## Figma MCP Rules

- Before modifying a complex visual effect, fetch the exact Figma node that owns it.
- When the user says an effect is wrong, compare current code against the relevant Figma node before patching.
- For alternate component states, tabs, carousel slides, or hidden layers, fetch the sibling/variant nodes instead of guessing.
- Preserve Figma section hierarchy unless the user asks for a redesign.
- If Figma MCP is unavailable, say so clearly and proceed from existing code/screenshots as a fallback.

## Asset Rules

- Move `http://localhost:*`, `blob:`, copied temp, and external generated assets into project-local assets.
- Use readable names: `SectionRoleIndex.ext` first, then semantic names when the visual content is clear.
- Keep a single asset module such as `src/omniporta-assets.ts` for generated project assets.
- Run a reference scan before deleting any asset.
- Prefer deterministic rename scripts for generated assets.
- After deleting or renaming assets, always run build.

Use `scripts/audit-figma-frontend.mjs` as a quick project audit when working in a generated React/Vite project.

## Component Rules

- First split by Figma top-level section: hero, features, device, security, CTA, ecosystem, etc.
- Do not over-extract Figma internals. Extract subcomponents only when they repeat or carry behavior.
- Good extraction candidates: corner frames, carousel indicators, section chips, device tabs, scroll helpers.
- Bad extraction candidates: one-off masks, blend layers, radial glow stacks, section-specific background art.
- Keep generated geometry intact until the section is visually verified.

## Interaction Rules

- Use React state for carousels, tabs, active indicators, and content/image switching.
- Indicators and displayed media must share one active state source.
- Navigation buttons should scroll to real section anchors.
- URL hash should update for nav clicks and direct links such as `#CTA`.
- Refresh without a hash should land at the top; refresh with a hash should land at that section.
- Auto-rotating tabs/carousels must preserve manual click behavior.

## Animation Rules

- Start with conservative, layered motion: opacity, small translate, small blur release.
- Trigger section animation when each section enters the viewport, not all at page load.
- For dense sections, use internal stagger so cards do not appear as one flat block.
- Always add `prefers-reduced-motion` fallbacks.
- Do not animate parent `opacity`, `filter`, or `transform` around `mix-blend-*` layers. It can create black backgrounds or temporary color inversion.
- Keep blend, mask, glow, and gradient layer DOM order stable unless Figma MCP confirms otherwise.
- When an animation "looks ugly", reduce distance, blur, glow, and easing complexity before adding more motion.

## Visual Repair Rules

- For retina screenshots, measure actual CSS pixels carefully. A 2x image showing 230 by 82 pixels may mean a 115 by 41 CSS button.
- For distorted SVGs, inspect `viewBox` and `preserveAspectRatio` before changing layout.
- For 1440px Figma canvases, handle page-edge fades as canvas boundary treatment, not broad decorative overlays.
- If the user says a change is broken or ugly, first revert the smallest related patch, then re-fetch/compare the Figma node.

## Verification

Run project checks after meaningful edits:

```bash
npm run lint
npm run build
```

For interaction or animation work, also run a local dev server and verify in browser:

- nav scroll and URL hash behavior
- direct hash loads
- carousel image/indicator sync
- tab active state and media switching
- first-load animation
- section reveal timing
- SVG aspect ratio
- asset loading
- blend/mask layers without black backgrounds

## Extra Reference

Read `references/review-checklist.md` when auditing a generated Figma project or before declaring the skill work complete.
