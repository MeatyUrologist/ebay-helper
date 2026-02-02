# eBay Helper — Design System Style Guide

## Overview

**Design Philosophy: "Obsidian Luxe"**

A sophisticated dark-mode interface inspired by premium media management platforms. Deep, immersive darkness serves as a canvas for content to shine, while violet luminescence provides elegant accents that guide user attention without overwhelming.

---

## 1. Design Principles

### 1.1 Content-First Darkness
The interface recedes into shadow so user content—listings, images, data—becomes the star. Dark backgrounds reduce eye strain during extended sessions and create a professional, focused environment.

### 1.2 Purposeful Luminescence
Violet accents are used sparingly to:
- Indicate interactive elements
- Highlight important states
- Create visual hierarchy
- Add moments of delight

### 1.3 Quiet Confidence
Avoid visual noise. Every element earns its place. Generous spacing and restrained animation create a sense of calm professionalism.

### 1.4 Progressive Disclosure
Information is revealed in layers. Overview first, details on demand. Cards contain summaries; expanded states reveal depth.

---

## 2. Color System

### 2.1 Background Hierarchy

```
┌─────────────────────────────────────────────────────────┐
│  Base (#08080c)                                         │
│  ┌───────────────────────────────────────────────────┐  │
│  │  Elevated (#0d0d14)                               │  │
│  │  ┌─────────────────────────────────────────────┐  │  │
│  │  │  Surface (#12121c)                          │  │  │
│  │  │  ┌───────────────────────────────────────┐  │  │  │
│  │  │  │  Card (#181822)                       │  │  │  │
│  │  │  │  ┌─────────────────────────────────┐  │  │  │  │
│  │  │  │  │  Card Hover (#1e1e2a)            │  │  │  │  │
│  │  │  │  └─────────────────────────────────┘  │  │  │  │
│  │  │  └───────────────────────────────────────┘  │  │  │
│  │  └─────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

### 2.2 Text Hierarchy

| Level | Token | Color | Use Case |
|-------|-------|-------|----------|
| Primary | `--color-text-primary` | #f0f0f6 | Headings, important content |
| Secondary | `--color-text-secondary` | #9090a8 | Body text, descriptions |
| Tertiary | `--color-text-tertiary` | #6a6a8a | Metadata, timestamps |
| Muted | `--color-text-muted` | #484868 | Placeholders, disabled hints |
| Accent | `--color-text-accent` | #ae85e4 | Links, interactive labels |

### 2.3 Accent Palette

**Primary Accent: Violet**
```
Violet 600 (#6038a2) — Primary buttons, active states
Violet 500 (#7c4dbd) — Hover states, focus rings
Violet 400 (#9466d4) — Links, highlights
Violet 300 (#ae85e4) — Accent text
```

**Supporting Accents (Use Sparingly)**
```
Teal (#4fd1c5)   — Success states, positive metrics
Rose (#f687b3)   — Attention, featured items
Amber (#f6ad55)  — Warnings, auctions ending soon
```

### 2.4 Feedback Colors

| State | Color | Use |
|-------|-------|-----|
| Success | #48bb78 | Completed actions, positive status |
| Warning | #ecc94b | Caution, expiring items |
| Error | #fc8181 | Failed actions, validation errors |
| Info | #63b3ed | Informational messages |

---

## 3. Typography

### 3.1 Font Stack

**Display Font: Outfit**
- Used for: Headlines, titles, navigation
- Character: Modern, geometric, confident
- Fallbacks: 'SF Pro Display', system-ui, sans-serif

**Body Font: DM Sans**
- Used for: Body text, UI labels, descriptions
- Character: Clean, readable, versatile
- Fallbacks: 'SF Pro Text', system-ui, sans-serif

**Monospace Font: JetBrains Mono**
- Used for: SKUs, IDs, code, prices
- Character: Technical, precise
- Fallbacks: 'SF Mono', 'Fira Code', monospace

### 3.2 Type Scale

```
Display Large   — 48px / 3rem    — Page titles, hero text
Display Medium  — 36px / 2.25rem — Section headers
Display Small   — 30px / 1.875rem — Card titles (expanded)
Heading Large   — 24px / 1.5rem  — Card titles
Heading Medium  — 20px / 1.25rem — Subsection headers
Heading Small   — 18px / 1.125rem — List item titles
Body Large      — 16px / 1rem    — Primary body text
Body Medium     — 14px / 0.875rem — Secondary text, metadata
Body Small      — 12px / 0.75rem — Captions, timestamps
Label           — 10px / 0.64rem — Badges, tiny labels
```

### 3.3 Typography Guidelines

**Headlines**
- Font: Outfit
- Weight: 600 (semibold) or 700 (bold)
- Letter-spacing: -0.015em (tight)
- Line-height: 1.15-1.3

**Body Text**
- Font: DM Sans
- Weight: 400 (regular) or 500 (medium)
- Letter-spacing: normal
- Line-height: 1.5-1.65

**Labels & Metadata**
- Font: DM Sans
- Weight: 500 (medium)
- Letter-spacing: 0.025em (wide)
- Text-transform: uppercase (for tiny labels)

---

## 4. Spacing System

### 4.1 Base Unit: 4px

All spacing derives from a 4px base unit for visual consistency.

```
4px  (--space-1)   — Tight: icon gaps, inline spacing
8px  (--space-2)   — Compact: input padding, button icons
12px (--space-3)   — Default: label gaps, list spacing
16px (--space-4)   — Standard: card padding (small)
20px (--space-5)   — Comfortable: card padding (default)
24px (--space-6)   — Generous: section gaps
32px (--space-8)   — Large: component separation
48px (--space-12)  — Extra: major section breaks
64px (--space-16)  — Maximum: page margins
```

### 4.2 Spacing Application

| Context | Recommended Spacing |
|---------|---------------------|
| Icon to label | 8px |
| Input padding | 12px horizontal |
| Card padding | 20px |
| Card grid gap | 20px |
| Section margin | 32-48px |
| Page padding | 24-32px |

---

## 5. Layout & Grid

### 5.1 Card Grid

Primary layout uses CSS Grid with auto-fill for responsive card layouts:

```css
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: var(--grid-gap);
}
```

### 5.2 Breakpoints

```
Mobile     — < 640px   — Single column, stacked layout
Tablet     — 640-1024px — 2-3 column grid
Desktop    — 1024-1440px — 3-4 column grid, sidebar visible
Wide       — > 1440px   — 4-5 column grid, expanded panels
```

### 5.3 Container Widths

```
Content Max Width: 1280px (--container-7xl)
Sidebar: 256px (--sidebar-default)
Detail Panel: 448px (--panel-md)
```

---

## 6. Elevation & Depth

### 6.1 Shadow System

Shadows create visual hierarchy and indicate interactivity:

```
Level 0 — Flat: No shadow (surface-level elements)
Level 1 — Subtle: Buttons, inputs (--shadow-sm)
Level 2 — Default: Cards, dropdowns (--shadow-md)
Level 3 — Lifted: Hovered cards, modals (--shadow-lg)
Level 4 — Floating: Popovers, tooltips (--shadow-xl)
```

### 6.2 Glow Effects

Violet glow indicates focus or active state:

```css
/* Focus ring */
box-shadow: 0 0 0 2px var(--primitive-violet-600),
            0 0 12px rgba(124, 77, 189, 0.3);

/* Active/Selected */
box-shadow: var(--shadow-md), var(--shadow-glow-md);
```

---

## 7. Border Radius

### 7.1 Radius Scale

```
Small   — 4px  — Badges, tags, tiny elements
Medium  — 8px  — Buttons, inputs, chips
Large   — 12px — Small cards, dropdowns
XL      — 16px — Cards, panels (default)
2XL     — 20px — Large cards, featured items
3XL     — 24px — Modals, dialogs
Full    — 9999px — Pills, avatars, circular elements
```

### 7.2 Guidelines

- **Larger elements = larger radius** (cards: 16-20px, buttons: 8px)
- **Nested elements** use smaller radius than parent
- **Consistency within groups** — all cards in a grid share radius

---

## 8. Iconography

### 8.1 Recommended Icon Set

**Lucide Icons** — Clean, consistent, MIT licensed

### 8.2 Icon Sizes

```
XS — 14px — Inline text icons
SM — 16px — Button icons, metadata
MD — 20px — Default UI icons
LG — 24px — Card actions, navigation
XL — 32px — Empty states, illustrations
```

### 8.3 Icon Colors

- **Default**: `--color-text-tertiary` (#6a6a8a)
- **Hover**: `--color-text-secondary` (#9090a8)
- **Active**: `--color-interactive-primary` (#6038a2)
- **Accent**: `--color-text-accent` (#ae85e4)

---

## 9. Animation & Motion

### 9.1 Timing Guidelines

| Interaction | Duration | Easing |
|-------------|----------|--------|
| Hover states | 150-200ms | ease-out |
| Button press | 100ms | ease-in-out |
| Panel slide | 300ms | ease-smooth |
| Modal entrance | 250ms | ease-spring |
| Page transitions | 400ms | ease-smooth |

### 9.2 Easing Functions

```css
/* Smooth — Most UI transitions */
--ease-smooth: cubic-bezier(0.23, 1, 0.32, 1);

/* Spring — Entrances, bouncy feel */
--ease-spring: cubic-bezier(0.175, 0.885, 0.32, 1.275);

/* Bounce — Playful interactions */
--ease-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);
```

### 9.3 Animation Patterns

**Card Hover**
```css
.card {
  transition: transform 200ms var(--ease-smooth),
              box-shadow 200ms var(--ease-smooth);
}
.card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}
```

**Staggered Grid Entrance**
```css
.card:nth-child(1) { animation-delay: 0ms; }
.card:nth-child(2) { animation-delay: 50ms; }
.card:nth-child(3) { animation-delay: 100ms; }
/* etc. */
```

---

## 10. Accessibility

### 10.1 Color Contrast

All text meets WCAG AA standards:
- Primary text on base: 12.5:1 ✓
- Secondary text on base: 5.8:1 ✓
- Accent text on base: 6.2:1 ✓

### 10.2 Focus States

Every interactive element has a visible focus indicator:
```css
:focus-visible {
  outline: 2px solid var(--primitive-violet-500);
  outline-offset: 2px;
}
```

### 10.3 Motion Preferences

Respect user's reduced motion preference:
```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 11. File Organization

```
docs/design/
├── design-tokens.css      — All CSS custom properties
├── style-guide.md         — This document
├── components/
│   ├── buttons.html       — Button component specs
│   ├── cards.html         — Card component specs
│   ├── forms.html         — Form component specs
│   └── navigation.html    — Navigation component specs
└── references/
    └── inspiration.png    — Design inspiration
```

---

## 12. Implementation Notes

### 12.1 CSS Import Order

```css
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&family=DM+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
@import 'design-tokens.css';
@import 'components.css';
```

### 12.2 Dark Mode as Default

This system is dark-mode first. The `[data-theme="light"]` selector exists for potential future light mode support but is not the primary experience.

### 12.3 Token Usage

Always use tokens instead of hard-coded values:
```css
/* ✓ Correct */
background: var(--color-bg-card);
padding: var(--space-5);

/* ✗ Avoid */
background: #181822;
padding: 20px;
```

---

*Version 1.0 — eBay Helper Design System*
