# Review Checklist

Use this checklist before finishing a Figma Desktop MCP to frontend project.

## Source

- Relevant Figma node or component was fetched through Figma Desktop MCP.
- Current code was compared against Figma for fragile effects.
- `data-node-id` or `data-name` remains available where future mapping is useful.

## Project Structure

- Generated monolith was split by top-level section.
- Section order still matches Figma.
- Reusable components were extracted only for repeated stable patterns.
- One-off Figma art layers were not generalized prematurely.

## Assets

- No `localhost:*` Figma assets remain in runtime source.
- Local asset names are readable.
- Asset exports are centralized.
- Deleted assets were checked for references.
- Build passes after asset rename/delete work.

## Interaction

- Nav controls are real interactive elements.
- Section anchors exist.
- URL hashes work for direct loads and nav clicks.
- Carousel/tab indicators and media use shared state.
- Auto-rotation does not break manual selection.

## Animation

- Page-load and scroll-reveal animations are not fighting each other.
- Section reveals trigger when visible, not before scroll.
- `prefers-reduced-motion` is handled.
- `mix-blend-*` layers are not wrapped in animated parent opacity/filter/transform.
- Mask, blend, and glow DOM order remains stable.

## Visual QA

- Retina screenshot dimensions were interpreted as CSS pixels.
- SVGs keep their intrinsic aspect ratio unless Figma says otherwise.
- Edge fades are narrow and purposeful.
- Text and buttons do not overflow.
- Browser screenshot or manual browser check was done for visual changes.

## Final Gate

Run:

```bash
npm run lint
npm run build
```
