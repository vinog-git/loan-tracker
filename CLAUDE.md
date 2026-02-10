# Project Rules

## Principle
Do not add more than what is asked. Keep it simple. Be consistent.

---

## Layout & Containers

- **All pages** use `max-w-5xl mx-auto px-4 py-8` as the outer wrapper — no exceptions.
- No page should use a different max-width (not `max-w-2xl`, not `max-w-7xl`).
- Grids, cards, and content inside the wrapper can vary, but the wrapper itself is always `max-w-5xl`.

---

## Typography

| Element | Classes |
|---------|---------|
| Page title (h1) | `text-2xl font-semibold` |
| Section heading (h2) | `text-lg font-semibold` |
| Card title | `text-base font-medium` |
| Body text | `text-sm` (default) |
| Muted/helper text | `text-sm text-muted-foreground` |
| Small labels | `text-xs text-muted-foreground` |

- Never use `font-bold` for headings — use `font-semibold`.
- Never use `text-xl` for page titles — always `text-2xl`.

---

## Breadcrumbs & Navigation

- Every page except the root (`/templates`) must show a **breadcrumb bar** below the navbar.
- Breadcrumb format: `Parent > Current` using `>` as separator, plain text links.
- Breadcrumb links use `text-sm text-muted-foreground hover:text-foreground` for ancestors, `text-sm text-foreground` for the current (non-clickable) segment.
- No separate "Back" button — the breadcrumb serves as navigation.
- Breadcrumb sits at the top of the page wrapper, before the page title, with `mb-4`.

### Breadcrumb examples
| Page | Breadcrumb |
|------|------------|
| `/templates` | _(none — root page)_ |
| `/templates/:id` | `Templates > {template.name}` |
| `/templates/:id/loans/:id` | `Templates > {template.name} > {loan.name}` |
| `/compare` | _(none — top-level page)_ |
| `/dashboard` | _(none — top-level page)_ |

---

## URL Structure (Fragmented / Nested)

URLs must be hierarchical and resource-based. Every entity is accessed under its parent.

| Route | Page | Description |
|-------|------|-------------|
| `/templates` | TemplatesPage | List all templates (this is also `/`) |
| `/templates/:id` | TemplatePage | View a single template + its submissions + fill form |
| `/templates/:id/loans/:id` | LoanPage | View/edit a single loan submission |
| `/compare` | ComparePage | Side-by-side comparison (top-level) |
| `/dashboard` | DashboardPage | Widget dashboard (top-level) |

- **Always use `:id`** as the param name in route definitions (not `:templateId`, `:loanId`, etc.). Parse the correct segment positionally.
- Links navigating to a specific resource must always include the full nested path (e.g. `/templates/abc123`, not `/form/abc123`).
- `/` redirects to `/templates`.

---

## Route Params

- The URL param is always `:id`.
- When a page needs multiple IDs from nested segments (e.g. `/templates/:id/loans/:id`), use distinct param names only if React Router requires it: `:templateId` and `:loanId`. But the URL shape remains `/templates/{id}/loans/{id}`.

---

## Links & Navigation

- All internal links use React Router `<Link>` — never `<a href>`.
- Card actions that navigate to a different page use `<Link>`. Actions that stay on the same page (edit modal, delete) use `<Button>`.
- Never use `useNavigate()` for simple page links — use `<Link>` or `<Button asChild><Link>`.

---

## Loading & Empty States

- Loading: center a `<Spinner />` inside `flex items-center justify-center h-64`.
- Empty state: center icon + message inside `text-center py-16 text-muted-foreground`.
- Both sit inside the standard `max-w-5xl` page wrapper.

---

## Buttons

- **Text buttons** have text only — no icon prefix/suffix. e.g. `<Button>New Template</Button>`.
- **Icon buttons** have an icon only — no text. Use `size="icon"` and an `aria-label`. e.g. `<Button variant="ghost" size="icon" aria-label="Edit"><Pencil className="h-4 w-4" /></Button>`.
- Never mix icon + text in the same button.
- Icon size in icon-buttons: `h-4 w-4`.

---

## Cursors

- **Buttons, checkboxes, select triggers**: `cursor-pointer`, `disabled:cursor-not-allowed`.
- **Inputs (text/number/currency)**: `cursor-text`, `disabled:cursor-not-allowed`.
- These are set in the shadcn base components (`button.tsx`, `input.tsx`, `select.tsx`, `checkbox.tsx`).

---

## Dialogs / Pop-ups

- `DialogContent` is `flex flex-col max-h-[85vh]` — it caps height and arranges children vertically.
- `DialogHeader` and `DialogFooter` use `shrink-0` — they stay fixed at top/bottom.
- Scrollable content goes inside `<DialogBody>` (`flex-1 min-h-0 overflow-y-auto`).
- Structure: `DialogHeader` > `DialogBody` > `DialogFooter`. Always use this order.
- Never put `overflow-y-auto` or `max-h-*` on `DialogContent` directly — let `DialogBody` handle scrolling.

---

## Components

- Only add components/features that are explicitly asked for.
- Do not refactor, add docstrings, or "improve" code that wasn't part of the request.
- Do not create abstractions for one-off patterns.
