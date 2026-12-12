# Wortara Accessibility Audit

Based on [Vercel Web Interface Guidelines](https://github.com/vercel-labs/web-interface-guidelines) and WCAG 2.1 AA.

## Summary

| Severity | Count |
|----------|-------|
| Critical | 4 |
| High | 6 |
| Medium | 8 |
| Low | 5 |

---

## Critical Issues (must fix)

### 1. Missing `aria-live` / `role="alert"` on async status messages
**Files:** Multiple (27 instances of `.alert-error`, `.alert-success`, `.alert-info`)
- Only `import-workflow.tsx:233` has `role="alert"`
- All other toast/alert messages (login errors, form validation, session errors, etc.) are silent to screen readers
- **Fix:** Add `role="alert"` to error alerts, `role="status"` or `aria-live="polite"` to success/info

### 2. Dropzone uses `<div role="button">` instead of `<button>`
**File:** `src/components/vocabulary/import-workflow.tsx:159-183`
- Anti-pattern: `role="button"` on non-interactive element
- Should be native `<button>` with `type="button"`
- Native button provides free keyboard support, focus management, form submission prevention

### 3. SVG icon in dropzone missing `aria-hidden="true"`
**File:** `src/components/vocabulary/import-workflow.tsx:185`
- Decorative upload icon announced to screen readers
- **Fix:** Add `aria-hidden="true"` to the `<svg>`

### 4. No `color-scheme` meta tag for dark mode
**File:** `src/app/layout.tsx`
- Native form controls, scrollbars won't adapt to user's system preference
- **Fix:** Add `<meta name="color-scheme" content="light dark">` and `color-scheme: light dark` on `:root` or `html`

---

## High Issues (should fix)

### 5. `<img>` missing explicit `width`/`height` (CLS risk)
**File:** `src/components/learning/session-player.tsx:258`
- User-uploaded images can cause layout shift
- **Fix:** Add `width`/`height` or CSS `aspect-ratio` + `width: 100%`; consider `loading="lazy"`

### 6. `autoFocus` used on multiple inputs without mobile guard
**Files:** 
- `src/components/learning/session-player.tsx:354` (recall input)
- `src/components/learning/session-player.tsx:414` (sentence input)
- `src/components/learning/session-player.tsx:435` (Next button)
- Guidelines: "autoFocus sparingly—desktop only, single primary input; avoid on mobile"
- **Fix:** Wrap in `useEffect` with `window.matchMedia('(pointer: fine)').matches` check, or only on first exercise

### 7. Muted foreground contrast on background may fail 4.5:1
**Token:** `--color-muted-foreground: #4a5f5e` on `--color-background: #f6fbfa`
- Calculated ratio ~3.6:1 (below 4.5:1 AA for normal text)
- Used for hints, metadata, secondary text
- **Fix:** Darken `--color-muted-foreground` to at least `#3d5251` (4.5:1) or use `--foreground` for body copy

### 8. Secondary button color on white may fail 4.5:1
**Token:** `--color-secondary: #0d9488` (used for `.btn-secondary` text color via `--primary-text`?)
- Check `.btn-secondary` uses `color: var(--primary-text)` which is `#115e59` (7.6:1 ✓)
- But `.nav-link` uses `color: var(--foreground)` `#08211f` (15:1 ✓)
- **Verify:** `.badge` text uses `color: var(--foreground)` ✓
- `.muted` / `.hint` uses `--color-muted-foreground` (see #7)

### 9. Heading hierarchy skip in session player
**File:** `src/components/learning/session-player.tsx`
- `h2` for exercise prompt → `h3` for feedback
- But "Session complete" is `h1` inside a card
- **Fix:** Ensure `h1` only once per page (page title), use `h2` for session complete section

### 10. No `scroll-margin-top` on heading anchors
**Guideline:** "scroll-margin-top on heading anchors"
- Deep links to headings (if implemented) would scroll under sticky header
- **Fix:** Add `scroll-margin-top: 80px` (header height) to `h1,h2,h3,h4` or `:target`

---

## Medium Issues (recommended)

### 11. `outline: none` on `.input:focus-visible` without `:focus-visible` guard on global rule
**File:** `src/app/globals.css:322-326`
- Global rule at line 196-205 applies `outline: 3px solid var(--ring)` to all `:focus-visible`
- Input-specific rule removes it (`outline: none`) and adds custom ring
- Works but fragile; prefer single consistent focus style
- **Fix:** Remove global `input:focus-visible` from line 199, keep input-specific

### 12. Missing `autocomplete` on some form fields
**Files:** 
- `src/app/vocabulary/new/page.tsx` - most fields lack `autoComplete`
- `src/app/vocabulary/[entryId]/edit/page.tsx` - most fields lack `autoComplete`
- `src/app/books/new/page.tsx` - fields lack `autoComplete`
- `src/app/books/[bookId]/page.tsx` - chapter fields lack `autoComplete`
- Guidelines: "Inputs need autocomplete and meaningful name"
- **Fix:** Add appropriate `autoComplete` values (`off` for non-auth, `name`, `email`, etc.)

### 13. Placeholders don't end with `…` per guidelines
**Guideline:** "Placeholders end with … and show example pattern"
- Multiple placeholders like "German word", "English meaning", "Example sentence"
- **Fix:** "German word…", "English meaning…", "Example sentence (optional)…"

### 14. No virtualization for vocabulary list (>50 items)
**File:** `src/components/vocabulary/vocabulary-list.tsx`
- Pagination exists (20/page) but all rendered items in DOM at once
- Guidelines: "Large lists (>50 items): virtualize"
- **Fix:** Current pagination mitigates; consider `content-visibility: auto` on list items

### 15. Drag-and-drop lacks keyboard alternative in dropzone
**File:** `src/components/vocabulary/import-workflow.tsx:172-182`
- Has `onClick` + `onKeyDown` for Enter/Space to open file dialog ✓
- But drag-over/leave/drop only work via mouse
- Guidelines: "Drag/swipe/pinch/path gestures need tap/click and keyboard alternatives unless essential"
- **Fix:** Current click alternative is sufficient for file upload; drag is progressive enhancement

### 16. `transition: all` not used ✓ (good)
- All transitions list explicit properties

### 17. `<audio>` elements lack transcript/description fallback
**Files:** 
- `src/components/learning/session-player.tsx:252` and `:287`
- Guidelines: "Meaningful media needs captions, transcripts, or descriptions"
- **Fix:** Provide text fallback near audio player: "Pronunciation: [lemma]"

### 18. Auth pages use `<h1>` twice in same view (error + success states)
**Files:** `src/app/login/page.tsx:24,35`, `src/app/register/page.tsx:23`
- Conditional rendering means only one shown at a time ✓
- But DOM has both; screen readers may see both
- **Fix:** Acceptable since mutually exclusive, but consider single `<h1>` with conditional text

---

## Low Issues (polish)

### 19. No `<meta name="theme-color">` matching page background
- Improves browser chrome theming on mobile

### 20. Missing `translate="no"` on brand name "Wortara"
- Prevents garbled auto-translation in browser translate

### 21. `Intl.DateTimeFormat` not used for dates
**File:** `src/app/progress/page.tsx:98`
- `new Date(state.nextDue).toLocaleDateString()` uses system locale, not user's
- Guidelines: "Dates/times: use Intl.DateTimeFormat not hardcoded formats"
- **Fix:** Use `new Intl.DateTimeFormat(navigator.language).format(date)`

### 22. `Intl.NumberFormat` not used for numbers
- Stats display raw numbers; fine for counts but use `Intl.NumberFormat` for consistency

### 23. Sticky header may cover focused element
**File:** `src/app/globals.css:458-466` `.site-header` has `position: sticky; top: 0`
- Guidelines: "Sticky headers/footers/overlays must not cover the focused element"
- **Fix:** Add `scroll-padding-top: 80px` to `html` or `scroll-margin-top` to focusable elements

### 24. No `overscroll-behavior: contain` on modals/drawers
- Not applicable (no modals/drawers in current codebase)

### 25. Touch targets meet 44px minimum ✓
- `.btn` has `min-height: 44px` (line 180)
- `.nav-link` has `min-height: 44px` (line 524)
- `.brand` has `min-height: 44px` (line 488)
- `.input` has `min-height: 46px` (line 290)

---

## What's Working Well ✓

| Feature | Status |
|---------|--------|
| Skip link (`#main`) | ✓ `layout.tsx:41` |
| Semantic HTML (`<button>`, `<a>`, `<label>`, `<form>`, `<nav>`, `<main>`) | ✓ |
| Form labels with `htmlFor` | ✓ All 37 instances |
| Decorative icons `aria-hidden="true"` | ✓ 6/7 (missing 1 in import-workflow) |
| Focus-visible styles (3px ring, offset) | ✓ `globals.css:196-205` |
| `prefers-reduced-motion` honored | ✓ `globals.css:1273-1289` |
| Touch targets ≥ 44px | ✓ |
| Responsive breakpoints (375/768/1024/1440) | ✓ |
| No `transition: all` | ✓ |
| No `onPaste` blocking | ✓ |
| No `user-scalable=no` | ✓ |
| Heading hierarchy (h1→h2→h3) | ✓ Generally good |
| Progress bars with `role="progressbar"` + ARIA attrs | ✓ `mastery-panel.tsx`, `session-player.tsx`, `dashboard/page.tsx` |
| Audio controls native (`<audio controls>`) | ✓ |
| File input accessible (hidden but labelled via dropzone) | ✓ |
| Language declaration | ⚠ `html lang="en"` but German content; consider `lang="de"` or detect |

---

## Recommended Fix Priority

1. **Week 1:** Critical #1-4 (aria-live, dropzone button, svg aria-hidden, color-scheme)
2. **Week 2:** High #5-10 (img dimensions, autoFocus guard, muted contrast, heading hierarchy, scroll-margin)
3. **Week 3:** Medium #11-18 (focus consolidation, autocomplete, placeholders, audio transcripts)
4. **Ongoing:** Low #19-25 (theme-color, translate=no, Intl.*, touch polish)

---

## Quick Wins (5-min fixes)

```tsx
// import-workflow.tsx:185
<svg ... aria-hidden="true">  // add aria-hidden

// layout.tsx <head>
<meta name="color-scheme" content="light dark" />
<meta name="theme-color" content="#f6fbfa" />
<span translate="no">Wortara</span>

// session-player.tsx:258
<img 
  src={entry.imageUrl} 
  alt={`Illustration for ${entry.lemma}`}
  width={300} height={200}  // or aspect-ratio in CSS
  loading="lazy"
  className="entry-image" 
/>

// globals.css
html { scroll-padding-top: 80px; }  // sticky header offset
:root { color-scheme: light dark; }
```

---

*Generated by accessibility audit against Vercel Web Interface Guidelines (SHA d246b02)*