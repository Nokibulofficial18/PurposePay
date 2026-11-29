---
name: figma-design-to-website
description: Pixel-accurate implementation of a Figma / screenshot design into an existing website, replacing its generic AI-template look with the reference design's real UI/UX. Use this skill whenever the user provides a Figma link, Figma frame, design screenshot, or says "redesign", "re-skin", "implement this design", "match this UI", "make it look like this", or "convert this design to code" — even if they do not say "Figma". Covers token extraction, component inventory, responsive translation of mobile app frames to web, verification loops, and anti-AI-template rules.
---

# Figma Design → Website (Zero-Compromise Implementation)

You are replacing the UI/UX of an existing website with a specific reference design.
The goal is **fidelity first, polish second, creativity last**. Do not "improve" the design. Do not substitute defaults. Do not ship until every verification gate below passes.

---

## 0. Hard rules (read first, never violate)

1. **Never guess a value you can read.** Colors, font sizes, spacing, radii, shadows, gradients must come from the design source (Figma Dev Mode / MCP / API / inspect panel), not from eyeballing the screenshot.
2. **If a value can only be estimated from an image, label it `/* ESTIMATED */`** in the code and list it in the final report. Never present estimates as exact.
3. **Do not touch business logic, routing, data fetching, auth, or API calls** unless the user asks. This is a presentation-layer change. Preserve all existing functionality.
4. **No generic AI-template output.** See Section 9. If your result could be mistaken for a default Tailwind/shadcn landing page, it is wrong.
5. **No placeholders left behind.** No lorem ipsum, no `TODO`, no broken images, no `href="#"` that was previously a real link.
6. **Do not invent screens, sections, or features** that are not in the design. If something is missing, ask or flag it. Do not fill gaps silently.
7. **Do not declare done without running the verification loop** (Section 8) and producing the report (Section 10).
8. **Licensing:** If the design is a Figma Community file, check its license/attribution terms on the file's page. Reuse the layout and system, but replace the brand name, logo, illustrations, and avatar photos with the user's own assets unless the license explicitly allows reuse. Do not copy proprietary images or brand marks. Flag this to the user.

---

## 1. Inputs and how to read them

Accept any combination of: Figma URL, exported PNG/JPG, PDF, pasted CSS, brand assets.

### 1.1 Figma URL (preferred source of truth)
- If a **Figma MCP server / Dev Mode tool** is available, use it. Pull: node tree, auto-layout properties, variables/styles, text styles, effects, exported assets.
- Parse the URL: `figma.com/design/<FILE_KEY>/<name>?node-id=<ID>` — the `node-id` identifies the frame. Use `-` → `:` conversion for the API (`0-2` → `0:2`).
- If using the REST API, call `GET /v1/files/:key/nodes?ids=<id>` and `GET /v1/images/:key?ids=...&format=svg` for assets.
- If you **cannot** access the link (login wall, no token, no MCP): **say so immediately**. Do not pretend you read it. Ask the user for either (a) a Figma personal access token / MCP setup, or (b) exported frames at 2x plus the style panel values. Then continue using the screenshot with every inferred value marked ESTIMATED.

### 1.2 Screenshots
- Treat as visual reference only. Zoom into regions. Compare at 100% and 200%.
- Extract colors by sampling pixels, not by naming them ("orange"). Report as hex.
- Note that frames may be rotated/perspective-tilted *presentation mockups*. **The rotation, device bezels, drop shadows on the canvas, and dark presentation background are marketing presentation, not UI.** Implement the flat screen contents only, unless the user explicitly wants the mockup presented on the site.

### 1.3 Multiple frames
If there are several screens, read **all of them before writing code**. Build the shared system from the union of all screens, not from the first one.

---

## 2. Phase 1 — Audit before coding

Produce these artifacts in your working notes before touching the codebase:

### 2.1 Frame inventory
List every frame/screen: name, purpose, size, which components appear.

### 2.2 Design tokens table
| Token | Value | Source (node/style name or ESTIMATED) |
Fill for: colors (incl. gradients with stops and angle), typography (family, weight, size, line-height, letter-spacing), spacing scale, radii, borders, shadows (x, y, blur, spread, color, alpha), opacity, z-index layers, icon sizes, motion durations/easings if specified.

### 2.3 Component inventory
List each reusable component and its variants/states: e.g. button, pill/badge, card, list row, avatar, avatar stack, bottom nav, header, summary stat card, section header. For each: anatomy, all states (default, hover, active, focus, disabled, loading, empty), and which frames use it.

### 2.4 Existing-codebase audit
- Identify stack (framework, CSS approach, component library, build tool). **Match it. Do not introduce a new framework.**
- Map each existing page/component to the design frame that replaces it.
- List what will be deleted, restyled, or newly created.
- Find all hardcoded colors/fonts in the current code that conflict with the new tokens.

**Gate A:** Do not proceed until tokens, components, and mapping are written down.

---

## 3. Phase 2 — Build the design system first

1. Create tokens in the project's native system:
   - Plain CSS → `:root` custom properties
   - Tailwind → extend `theme` in config (colors, fontFamily, fontSize, borderRadius, boxShadow, spacing, backgroundImage for gradients)
   - CSS-in-JS / styled → a theme object
2. Name tokens **semantically** (`--color-surface-card`, `--color-status-owed`, `--gradient-hero`) rather than by hue (`--orange-2`).
3. Load the exact fonts. If the design's font is a licensed font, find the closest metric-compatible free alternative, state the substitution, and tune `letter-spacing`/`line-height` to match. Self-host or use `font-display: swap` with a fallback stack sized via `size-adjust` to avoid layout shift.
4. Define a spacing scale from the design's actual measurements (likely a 4px or 8px base). Do not use arbitrary pixel values scattered in components.
5. Add light/dark handling **only if the design specifies it**. If it shows only one theme, ship one theme.

**Gate B:** Render a temporary token/specimen page (colors, type scale, buttons, cards, pills) and compare side-by-side with the design before building screens. Delete the page afterward unless the user wants a style guide.

---

## 4. Phase 3 — Build components bottom-up

Order: primitives (icon, avatar, badge/pill, button) → composites (list row, stat card, bill card, nav) → layouts → pages.

For every component:
- Semantic HTML first (`<button>`, `<nav>`, `<ul>/<li>`, `<header>`, `<section>`, `<h1-h3>`). No `<div onclick>`.
- Accessible by default: visible focus ring, `aria-label` on icon-only buttons, `aria-current="page"` on active nav, sufficient contrast (verify **text on gradients** at worst-case stop), 44×44px minimum hit targets, `prefers-reduced-motion` respected.
- Every interactive state implemented, even if not drawn in the design. Derive states consistently from tokens (e.g. hover = +4% lightness or the design's explicit hover variant if given).
- Numbers/currency: use `font-variant-numeric: tabular-nums` and `Intl.NumberFormat`. Never hardcode formatting.
- Long content: handle truncation (`text-overflow`), wrapping, 0 items (empty state), 1 item, and 100 items.
- Images: `width`/`height` or `aspect-ratio` set, `loading="lazy"` below the fold, `alt` text, modern formats with fallback.
- Icons: use SVG exported from the design (or a single consistent icon set matched to stroke width/size). Never mix icon sets.

---

## 5. Translating app frames to a website

The reference may be **mobile app screens**. A website is not a phone. Do this deliberately:

| Design is… | Website does… |
|---|---|
| 390px mobile frames | **Mobile breakpoint (≤ 640px) = pixel-faithful to the frame.** This is the baseline. |
| Bottom floating nav | Keep on mobile. On ≥ 1024px convert to a **left rail or top nav** using the same pill/dark-glass styling, same icons, same active/FAB treatment. |
| Single-column stacked cards | Tablet: 2-column grid. Desktop: dashboard layout with summary row on top, main list + detail panel side by side, constrained `max-width` (≈ 1200–1280px). |
| Full-bleed gradient headers | Keep the gradient identity; cap content width and let the gradient extend edge-to-edge. |
| Separate screens (Home / Group detail / Groups list) | Routes or panels. On desktop, master–detail (list left, detail right) is preferred over full navigation. |

Rules:
- **Do not stretch mobile layouts** to desktop widths. Do not center a 390px column in a white void unless the user asks for that.
- Breakpoints must be justified by the content, not copied from a template. Test at 360, 390, 768, 1024, 1280, 1440, 1920.
- Preserve the design's **hierarchy and rhythm** (which element is biggest, where the accent color appears, how much whitespace separates groups) at every size.

---

## 6. Visual fidelity checklist (match exactly)

Check each against the source, per component:

- [ ] Gradient: stops, positions, angle, and whether it's linear/radial
- [ ] Corner radii (cards vs. pills vs. avatars vs. nav — they differ)
- [ ] Shadows: layered shadows reproduced layer by layer, not collapsed to one
- [ ] Borders / hairlines: width, color, alpha
- [ ] Type: family, weight, size, line-height, tracking, case, color; numeric figures are visually dominant where the design makes them so
- [ ] Spacing: padding inside cards, gap between rows, section gaps, safe areas
- [ ] Icon size and stroke weight; avatar sizes and **overlap offset in avatar stacks**
- [ ] Status colors applied consistently: *positive/owed-to-you* vs *negative/you-owe* vs *neutral/settled* (background tint + text color pair each)
- [ ] The prominent circular "+" action: size, color, ring/shadow, vertical offset relative to the nav bar
- [ ] Translucency / glass effects (`backdrop-filter`) with a solid fallback
- [ ] Image crops and masks

---

## 7. Reference observations — "Splitty" split-bill app (from the supplied screenshot)

Use as a **checklist of what to look for**, then replace every approximate value with the real one from Figma. Values marked ≈ are visual estimates and MUST be verified.

**Frames seen (3):**
1. **Home / Dashboard:** brand lockup (logo + "Splitty"), notification bell button + user avatar top-right; two dark summary cards ("You Owe" ≈ `$567.58`, "Owes you" ≈ `$826.43`) each with a diagonal arrow glyph; section header "Pending Bills" with "View All" link; bill cards (title, date, amount right-aligned, avatar stack, status pill); "Friends" section on a cream sheet with person rows (avatar, name, "Owes you $X" / "Settled up", chevron); floating dark pill bottom nav with an orange circular "+" FAB.
2. **Group detail ("Birthday House"):** orange header with back arrow, centered title, group avatar; white "You are owed" card with large green total and a black "Settle" button; "Who owes whom?" rows; month section header ("Mar 2024") with calendar icon button; expense rows colour-coded: red-tint = "You Owe", green-tint = "Owes you", neutral = "Not Involved"; each row has an emoji/icon avatar, title, date, right-aligned status label + amount.
3. **Groups list:** large "Groups" title + "You are in 3 groups." subtitle; expandable group cards (total amount, per-person owes rows, summary pill: green "You are owed", red "You owe", neutral "Settled up"); same floating nav with a different active item.

**Visual language:**
- Warm **orange → amber vertical gradient** screen headers (≈ `#FF7A4D` → `#FFB85C`) — ESTIMATED
- **Near-black warm** surfaces for stat cards and nav (≈ `#1B1613`–`#2B2522`) — ESTIMATED
- **Cream/off-white** sheet backgrounds (≈ `#F6F0E8`) and pure white cards — ESTIMATED
- **Semantic status pairs:** green pill bg (≈ `#B8F2BE`) + dark green text (≈ `#12803A`); red pill bg (≈ `#FFD9D9`) + crimson text (≈ `#C62828`); neutral beige pill — ESTIMATED
- Very large corner radii on cards and sheets; fully round pills and avatars
- Geometric sans with strong numeric weight for amounts (identify the exact family in Figma text styles)
- Dense but airy: tight type inside cards, generous gaps between groups
- Soft, diffused shadows on light cards; no hard borders

**Presentation-only (do NOT implement):** the tilted phone mockups, the dark brown presentation backdrop, the Figma selection handles, size label, and toolbar visible in the screenshot.

---

## 8. Verification loop (mandatory, repeat until clean)

Run this loop for **every screen at every breakpoint**:

1. **Render** the page (dev server / headless browser such as Playwright or Puppeteer).
2. **Screenshot** at the same frame size as the design (e.g. 390×844) at 2x device pixel ratio.
3. **Overlay or side-by-side compare** against the Figma export. Use an image-diff (e.g. `pixelmatch`) or flicker comparison. Target: no visible deviation in layout, color, type, radius, or spacing beyond sub-pixel antialiasing.
4. **List every discrepancy** in a table: element, expected, actual, fix.
5. **Fix and re-render.** Do not mark an item resolved without re-screenshotting.
6. **Interaction pass:** hover, focus (keyboard Tab through the whole page), active, disabled, loading, error, empty.
7. **Robustness pass:** very long names, very large amounts (`$1,234,567.89`), 0 and negative values, missing avatar, slow/failed image, 200% browser zoom, text-size increase.
8. **Automated checks:**
   - Lighthouse: Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 90, Performance reasonable (LCP < 2.5s, CLS < 0.1)
   - axe-core: 0 serious/critical violations
   - Console: 0 errors, 0 warnings
   - Build, type-check, and lint pass
   - Existing tests pass; update snapshot tests only for intended visual changes
9. **Regression check:** click through every pre-existing route and feature. Nothing that worked before may be broken.

**Gate C:** All of the above green. If any item cannot be verified (no browser available, etc.), say so explicitly — do not claim it passed.

---

## 9. Anti-AI-template rules (the reason this redesign exists)

The site currently looks "AI-generated." Eliminate these tells unless the design itself uses them:

- ❌ Purple/indigo → blue gradients, glowing blobs, gradient text on headings
- ❌ Centered hero with H1 + subtitle + two buttons ("Get Started" / "Learn More") as default
- ❌ Three identical icon-feature cards in a row; uniform card grids everywhere
- ❌ `rounded-xl` + `shadow-lg` + `border-gray-200` applied to everything
- ❌ Default Inter/system font stack with no typographic hierarchy
- ❌ Generic icon-in-colored-circle decorations
- ❌ Fade-up-on-scroll animation on every element
- ❌ Filler copy ("Empower your workflow", "Seamless experience", "Revolutionize")
- ❌ Emoji used as iconography where the design uses real icons/illustrations (note: if the design itself uses emoji-style avatars for expenses, replace with proper exported icon assets)
- ❌ Unmodified shadcn/MUI/Bootstrap component look

Instead: use the design's actual palette, type, radii, density, and asymmetry. Write specific, human copy; where the design supplies copy, **use it verbatim**.

---

## 10. Execution protocol and final report

### Working style
- Work in small, reviewable steps: tokens → primitives → components → one screen at a time. Commit (or checkpoint) after each verified step.
- Prefer editing existing components over creating parallel duplicates. Delete dead code and unused CSS/assets once replaced.
- If the design is ambiguous or two frames conflict, **ask one precise question** rather than guessing.
- If you hit a limitation (cannot access Figma, font unavailable, asset missing), report it at once with a proposed fallback.

### Final report (required format)
1. **Summary** — what was replaced, which stack was used.
2. **Source access** — did you read Figma directly, or work from a screenshot? State plainly.
3. **Tokens** — table of the final values; mark any ESTIMATED.
4. **Screens/components delivered** — mapped to design frames.
5. **Verification evidence** — screenshots/diffs per breakpoint, Lighthouse/axe numbers, test results.
6. **Deviations** — every place the implementation differs from the design and why (font substitution, responsive adaptation, accessibility contrast fix).
7. **Unverified / open items** — anything not tested, assets needing replacement, licensing/attribution to confirm.
8. **Files changed** — list.

If any gate failed, the report must say **"NOT COMPLETE"** and list exactly what remains. Never overstate.
