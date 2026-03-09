# Redesign Agent

Apply the glassmorphism dark theme from the Stitch-generated designs to the Loan Tracker+ app.

## Design Reference

Read the design system at `agents/design-reference/design-system.md` before making any changes. It contains the full color palette, glass morphism classes, typography, card/table/input/button/navbar styles, and Tailwind config additions.

## Scope

The app uses React + Tailwind v4 + shadcn/ui. All styling flows through:

1. **CSS variables** in `client/src/index.css` (theme colors, fonts)
2. **Base UI components** in `client/src/components/ui/` (button, input, card, dialog, table, etc.)
3. **Page components** in `client/src/pages/` and `client/src/components/`

## Step-by-Step Plan

### Phase 1: Theme Foundation (CSS + Tailwind)

1. **Update `client/src/index.css`**:
   - Replace Inter font import with Manrope: `https://fonts.googleapis.com/css2?family=Manrope:wght@300;400;500;600;700&display=swap`
   - Update dark mode CSS variables to match the new palette:
     - `--background`: `#0a0c10` (dark base)
     - `--card`: glass surface color
     - `--primary`: `#e65100` (orange — the app's existing primary)
     - `--border`: `rgba(255, 255, 255, 0.1)`
     - `--muted-foreground`: slate-400 equivalent
   - Add glass morphism utility classes (`.glass`, `.glass-dark`, `.glass-heavy`, `.glass-blue`)
   - Add mesh gradient background styles (`.bg-mesh`)
   - Set `font-family: 'Manrope', sans-serif` as default

2. **Add accent color variables** if not already present:
   - `--accent-blue: #1565c0`
   - `--accent-red: #d32f2f`
   - `--accent-orange: #e65100`

### Phase 2: Base UI Components

Update these shadcn components to match the design system:

3. **`button.tsx`**: Update default variant to use glass styling for ghost/outline, keep primary as `bg-primary`. Add `rounded-xl` and `shadow-lg shadow-primary/20` to default.

4. **`input.tsx`**: Update to `bg-slate-800/40 border-slate-700 rounded-xl` with `focus:border-primary focus:ring-1 focus:ring-primary/30`.

5. **`card.tsx`**: Apply glass morphism — `bg-[rgba(255,255,255,0.03)] backdrop-blur-[12px] border-white/10 rounded-2xl`.

6. **`dialog.tsx`**: Apply `glass-heavy` styling to `DialogContent`.

7. **`table.tsx`**: Update header to `bg-white/5`, rows to `divide-white/5` with `hover:bg-white/[0.02]`.

8. **`select.tsx`**: Match input styling — `bg-slate-800/40 border-slate-700 rounded-xl`.

9. **`checkbox.tsx`**: Match with `bg-slate-800/40 border-slate-700`.

### Phase 3: Layout Components

10. **`Navbar.tsx`**: Apply `glass-dark` class, sticky positioning, update nav link styles to `text-slate-400 hover:text-white`, active link `text-white`.

11. **`LoginPage.tsx`**: Add `bg-mesh` to page background. Apply `glass-heavy` to login dialog card.

### Phase 4: Page-Specific Updates

12. **`DashboardPage.tsx` / dashboard components**: Use `glass-blue` for stat cards with `border-l-4` colored borders.

13. **`SubmissionsPage.tsx`**: Glass table styling.

14. **`ProjectionsPage.tsx`**: Glass cards for summary stats, chart containers.

15. **`LoanPage.tsx`**: Glass card for loan details.

16. **`TemplatesPage.tsx`**: Glass cards for template list.

## Rules

- Follow all rules in CLAUDE.md (max-w-5xl wrapper, typography hierarchy, button rules, etc.)
- Only change styling classes — do NOT change functionality, state management, or API calls
- Keep all existing component props and interfaces unchanged
- Dark theme only — this app does not need a light theme toggle (but keep the CSS variable structure)
- Test that the app still renders correctly after each phase
- Do NOT add Material Symbols icons — the app uses Lucide React icons

## How to Run

```bash
cd client && npm run dev
```

Open http://localhost:5173 to verify changes visually after each phase.

## Verification Checklist

After all changes:
- [ ] Login page: dark mesh background, glassmorphism login dialog
- [ ] Navbar: glass-dark with backdrop blur, orange logo accent
- [ ] Templates page: glass cards
- [ ] Submissions/Loans page: glass table with hover rows
- [ ] Dashboard: glass stat cards with colored borders, chart container
- [ ] Projections: glass cards, chart area
- [ ] Dialogs: glass-heavy backdrop
- [ ] Inputs: dark slate background, blue focus ring
- [ ] Buttons: primary orange with shadow glow
- [ ] Font: Manrope throughout
