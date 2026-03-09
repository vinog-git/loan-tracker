# Design System Reference

Extracted from Stitch designs: login, dashboard, projections.

---

## 1. Color Palette

### Backgrounds
| Token | Hex | Usage |
|-------|-----|-------|
| `bg-base` | `#0a0c10` | Login page background |
| `bg-dark` | `#111921` | Dashboard background |
| `bg-deep` | `#0a0e12` | Projections background |

### Primary & Accents
| Token | Hex | Usage |
|-------|-----|-------|
| `primary` | `#1565c0` / `#146bc2` | Primary blue (buttons, links, chart fills, borders) |
| `accent-orange` | `#e65100` | Orange accent (sign-in button, warning indicators, chart highlight) |
| `accent-red` | `#d32f2f` | Red accent (destructive, alerts, negative values) |
| `accent-blue` | `#1565c0` | Alias for primary blue |

### Surface Colors
| Token | Value | Usage |
|-------|-------|-------|
| `surface-glass` | `rgba(255, 255, 255, 0.03)` | Glass card background (login, projections) |
| `surface-glass-blue` | `rgba(20, 107, 194, 0.05)` | Blue-tinted glass card (dashboard) |
| `surface-glass-dark` | `rgba(17, 25, 33, 0.7)` | Dark glass (navbar, footer) |
| `surface-input` | `slate-800/40` | Input field background |

### Borders
| Token | Value | Usage |
|-------|-------|-------|
| `border-glass` | `rgba(255, 255, 255, 0.1)` | Standard glass border |
| `border-glass-subtle` | `rgba(255, 255, 255, 0.05)` | Subtle glass border (dark panels) |
| `border-input` | `slate-700` | Input field border |
| `divider` | `white/5` | Table row dividers |

### Text
| Token | Value | Usage |
|-------|-------|-------|
| `text-primary` | `white` / `slate-100` | Headings, primary text |
| `text-secondary` | `slate-400` | Body text, descriptions |
| `text-muted` | `slate-500` | Labels, helper text |
| `text-accent` | `primary` color | Links, active states |

---

## 2. Glass Morphism Classes

### `.glass` (standard glass card)
```css
.glass {
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 1rem; /* rounded-2xl */
}
```

### `.glass-heavy` (login card - stronger blur)
```css
.glass-heavy {
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 1rem;
}
```

### `.glass-blue` (dashboard cards - blue tint)
```css
.glass-blue {
  background: rgba(20, 107, 194, 0.05);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 1rem;
}
```

### `.glass-dark` (navbar, dark panels)
```css
.glass-dark {
  background: rgba(17, 25, 33, 0.7);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.05);
}
```

---

## 3. Typography

### Font Family
- **Primary**: `'Manrope', sans-serif`
- Google Fonts import: `https://fonts.googleapis.com/css2?family=Manrope:wght@300;400;500;600;700&display=swap`

### Heading Styles
| Element | Classes |
|---------|---------|
| Page title (h1) | `text-2xl font-semibold text-white` |
| Section heading (h2) | `text-lg font-semibold text-white` |
| Card title | `text-base font-medium text-white` |
| Stat value (large) | `text-3xl font-semibold text-white` |
| Stat label | `text-sm text-slate-400` |

### Body & Labels
| Element | Classes |
|---------|---------|
| Body text | `text-sm text-slate-400` |
| Helper text | `text-xs text-slate-500` |
| Table header | `text-xs font-medium text-slate-500 uppercase tracking-wider` |
| Table cell | `text-sm text-slate-300` |
| Badge/tag | `text-xs font-medium` with colored bg |

---

## 4. Card Styles

### Standard Glass Card
```
rounded-2xl p-6
bg-[rgba(255,255,255,0.03)] backdrop-blur-[12px]
border border-white/10
```

### Stat Card (with colored left border)
```
rounded-2xl p-6
bg-[rgba(20,107,194,0.05)] backdrop-blur-[12px]
border border-white/10
border-l-4 border-l-[color]
```
Border-left colors: `#146bc2` (blue), `#e65100` (orange), `#d32f2f` (red), `#22c55e` (green).

### Stat Card with Background Icon
```
rounded-2xl p-6 relative overflow-hidden
bg-[rgba(255,255,255,0.03)] backdrop-blur-[12px]
border border-white/10
```
Background icon: `absolute right-4 top-4 text-6xl opacity-5` (oversized, near-invisible icon watermark).

---

## 5. Table Styles

### Table Container
```
rounded-2xl overflow-hidden
bg-[rgba(255,255,255,0.03)] backdrop-blur-[12px]
border border-white/10
```

### Table Header
```
bg-white/5
text-xs font-medium text-slate-500 uppercase tracking-wider
px-6 py-4
```

### Table Rows
```
divide-y divide-white/5
px-6 py-4
text-sm text-slate-300
transition-colors hover:bg-white/[0.02]
```

### Table Cell Variants
- **Status badge**: `px-3 py-1 rounded-full text-xs font-medium` with colored bg (e.g., `bg-green-500/10 text-green-400`)
- **Progress bar in cell**: `h-2 rounded-full bg-white/10` container, `h-full rounded-full bg-[color]` fill
- **Numeric/money**: `font-medium tabular-nums`

---

## 6. Input Styles

### Text Input
```
w-full bg-slate-800/40 border border-slate-700 rounded-xl
p-4 pl-12
text-white placeholder-slate-500
focus:outline-none focus:border-[#1565c0] focus:ring-1 focus:ring-[#1565c0]/30
transition-all
```

### Input with Icon Prefix
- Wrapper: `relative`
- Icon: `absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 h-5 w-5`
- Input: `pl-12` (left padding to clear icon)

### Range Slider
```
w-full h-2 rounded-full bg-white/10
accent-[#1565c0]
```
Custom thumb styling with accent color.

### Select / Dropdown
```
bg-slate-800/40 border border-slate-700 rounded-xl
p-3 text-white
focus:border-[#1565c0]
```

---

## 7. Button Styles

### Primary Button (Orange)
```
w-full bg-[#e65100] hover:bg-[#e65100]/90
text-white font-medium
py-4 rounded-xl
shadow-lg shadow-[#e65100]/20
transition-all
```

### Primary Button (Blue)
```
bg-[#1565c0] hover:bg-[#1565c0]/90
text-white font-medium
px-6 py-3 rounded-xl
shadow-lg shadow-[#1565c0]/20
transition-all
```

### Outline / Ghost Button
```
bg-white/5 hover:bg-white/10
text-slate-300 hover:text-white
border border-white/10
px-4 py-2 rounded-xl
transition-all
```

### Icon Button
```
p-2 rounded-xl
bg-white/5 hover:bg-white/10
text-slate-400 hover:text-white
transition-all
```

---

## 8. Navbar Styles

```
sticky top-0 z-50
bg-[rgba(17,25,33,0.7)] backdrop-blur-[16px]
border-b border-white/5
px-6 py-3
```

### Nav Layout
- Flex row: logo left, nav links center, actions right
- Logo: icon + app name `text-lg font-semibold text-white`
- Nav links: `text-sm text-slate-400 hover:text-white transition-colors`
- Active nav link: `text-white` with subtle underline or background

---

## 9. Background Styles

### Mesh Gradient (Login)
```css
body {
  background-color: #0a0c10;
  background-image:
    radial-gradient(at 20% 80%, rgba(230, 81, 0, 0.15) 0%, transparent 50%),
    radial-gradient(at 80% 20%, rgba(21, 101, 192, 0.15) 0%, transparent 50%),
    radial-gradient(at 50% 50%, rgba(21, 101, 192, 0.05) 0%, transparent 70%);
}
```

### Dark Gradient (Dashboard)
```css
body {
  background-color: #111921;
  background-image:
    radial-gradient(at 0% 0%, rgba(20, 107, 194, 0.08) 0%, transparent 50%),
    radial-gradient(at 100% 100%, rgba(230, 81, 0, 0.05) 0%, transparent 50%);
}
```

### Deep Gradient (Projections)
```css
body {
  background-color: #0a0e12;
  background-image:
    radial-gradient(at 30% 20%, rgba(21, 101, 192, 0.1) 0%, transparent 50%),
    radial-gradient(at 70% 80%, rgba(230, 81, 0, 0.08) 0%, transparent 50%);
}
```

---

## 10. Tailwind Config Additions

### Colors (add to theme extend)
```js
colors: {
  // Backgrounds
  'bg-base': '#0a0c10',
  'bg-dark': '#111921',
  'bg-deep': '#0a0e12',
  // Accents
  'accent-orange': '#e65100',
  'accent-red': '#d32f2f',
  'accent-blue': '#1565c0',
}
```

### Custom Utilities (add to CSS)
```css
/* Glass morphism utilities */
.glass {
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.glass-heavy {
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.glass-blue {
  background: rgba(20, 107, 194, 0.05);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.glass-dark {
  background: rgba(17, 25, 33, 0.7);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.05);
}
```

### Font Family
Replace Inter with Manrope in the Google Fonts import and set as default:
```css
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@300;400;500;600;700&display=swap');
```
```js
fontFamily: {
  sans: ['Manrope', 'sans-serif'],
}
```

---

## Quick Reference: Component Recipes

### Glass Card
```html
<div class="rounded-2xl p-6 bg-[rgba(255,255,255,0.03)] backdrop-blur-[12px] border border-white/10">
  ...
</div>
```

### Stat Card with Left Border
```html
<div class="rounded-2xl p-6 bg-[rgba(20,107,194,0.05)] backdrop-blur-[12px] border border-white/10 border-l-4 border-l-[#146bc2]">
  <p class="text-sm text-slate-400">Label</p>
  <p class="text-3xl font-semibold text-white mt-1">$12,345</p>
</div>
```

### Input with Icon
```html
<div class="relative">
  <MailIcon class="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" />
  <input class="w-full bg-slate-800/40 border border-slate-700 rounded-xl p-4 pl-12 text-white placeholder-slate-500 focus:outline-none focus:border-[#1565c0] focus:ring-1 focus:ring-[#1565c0]/30 transition-all" />
</div>
```

### Glass Table
```html
<div class="rounded-2xl overflow-hidden bg-[rgba(255,255,255,0.03)] backdrop-blur-[12px] border border-white/10">
  <table class="w-full">
    <thead class="bg-white/5">
      <tr>
        <th class="px-6 py-4 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Column</th>
      </tr>
    </thead>
    <tbody class="divide-y divide-white/5">
      <tr class="hover:bg-white/[0.02] transition-colors">
        <td class="px-6 py-4 text-sm text-slate-300">Value</td>
      </tr>
    </tbody>
  </table>
</div>
```
