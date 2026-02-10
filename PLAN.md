# Loan Comparison App - Implementation Plan

## Context

Building a React + Tailwind CSS app for loan calculations and comparisons. The app has a dynamic form builder for designing custom forms, a form renderer for data entry, a loan comparison view with two side-by-side workspaces, and a dashboard with configurable widgets (tenure charts, EMI breakdowns). Data persists to MongoDB Atlas.

**Why a Node.js backend is needed:** MongoDB cannot be accessed directly from a browser (no TCP support, credential exposure risk). A lightweight Express API sits between React and MongoDB:

```
[React :5173] --HTTP--> [Express API :3001] --TCP/TLS--> [MongoDB Atlas]
```

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | Vite + React 19 + TypeScript (any allowed) + Tailwind CSS v4 + shadcn/ui |
| Charts | Recharts (free, simple, React-native) |
| Routing | React Router |
| Backend | Express.js + Mongoose + TypeScript |
| Database | MongoDB Atlas (free M0 cluster) |

**Recharts** — lightweight, composable, built on D3. Supports LineChart with tooltips (perfect for tenure plot with EMI/principal/interest hover details).

---

## Theme

- **Colors:** Dark orange (`#e65100`), dark grey (`#2d2d2d`), red (`#d32f2f`), black (`#1a1a1a`)
- **Font:** Inter (clean, elegant, widely available via Google Fonts)
- **Style:** Dark theme — black/dark grey backgrounds, orange accents, red for alerts/warnings
- Custom shadcn/ui theme overrides in CSS variables

---

## Project Structure

```
app-loan/
├── client/                        # Vite + React + TypeScript
│   ├── src/
│   │   ├── main.tsx
│   │   ├── App.tsx                # Router setup + Navbar layout
│   │   ├── index.css              # Tailwind + shadcn + theme colors + Inter font
│   │   ├── lib/
│   │   │   └── utils.ts           # shadcn cn() utility
│   │   ├── api/
│   │   │   ├── client.ts          # Fetch wrapper (base URL config)
│   │   │   ├── templates.ts       # Template CRUD API calls
│   │   │   ├── loans.ts           # Loan submission API calls
│   │   │   └── widgets.ts         # Widget config API calls
│   │   ├── components/
│   │   │   ├── ui/                # shadcn/ui components (auto-generated)
│   │   │   ├── Navbar.tsx         # Top navigation bar with route links
│   │   │   ├── Spinner.tsx        # Loading spinner component
│   │   │   ├── form-builder/
│   │   │   │   ├── FormBuilderModal.tsx   # Dialog to construct form
│   │   │   │   ├── FieldConfigurator.tsx  # Configure one field
│   │   │   │   ├── FieldList.tsx          # List of fields + move up/down
│   │   │   │   └── FieldTypeSelector.tsx  # Type dropdown
│   │   │   ├── form-renderer/
│   │   │   │   ├── DynamicForm.tsx        # Render form from template
│   │   │   │   └── DynamicField.tsx       # Render one field by type
│   │   │   ├── comparison/
│   │   │   │   ├── ComparisonPage.tsx     # Two side-by-side loan workspaces
│   │   │   │   └── LoanPanel.tsx          # Single loan workspace panel
│   │   │   └── dashboard/
│   │   │       ├── DashboardPage.tsx      # Widget grid + add widget controls
│   │   │       ├── WidgetContainer.tsx    # Wrapper: loan selector + widget content
│   │   │       ├── TenurePlotWidget.tsx   # Line chart: tenure vs EMI breakdown
│   │   │       └── AddWidgetModal.tsx     # Dialog to pick widget type
│   │   ├── pages/
│   │   │   ├── TemplatesPage.tsx
│   │   │   ├── FormPage.tsx
│   │   │   ├── ComparePage.tsx
│   │   │   └── DashboardPage.tsx
│   │   ├── hooks/
│   │   │   ├── useTemplates.ts
│   │   │   ├── useLoanData.ts
│   │   │   └── useWidgets.ts
│   │   ├── utils/
│   │   │   ├── fieldTypes.ts
│   │   │   └── loanCalculations.ts  # EMI, principal/interest split, tenure math
│   │   └── types/
│   │       └── index.ts             # Shared TypeScript types
│   ├── components.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── package.json
│
└── server/                        # Express API
    ├── index.ts
    ├── models/
    │   ├── FormTemplate.ts
    │   ├── LoanSubmission.ts
    │   └── WidgetConfig.ts        # Saved widget layouts per user/dashboard
    ├── routes/
    │   ├── templates.ts
    │   ├── loans.ts
    │   └── widgets.ts
    ├── middleware/
    │   └── errorHandler.ts
    ├── .env                       # MONGODB_URI (committed to git)
    ├── tsconfig.json
    └── package.json
```

---

## Routes (Navbar)

| Route | Page | Description |
|-------|------|-------------|
| `/` | TemplatesPage | List of saved form templates + "New Template" button |
| `/form/:templateId` | FormPage | Fill and save a form (single workspace) |
| `/compare` | ComparePage | Two side-by-side loan workspaces for comparison |
| `/dashboard` | DashboardPage | Configurable widgets grid (charts, analytics) |

Navbar links: **Templates** | **Compare Loans** | **Dashboard**

---

## Data Models

### FormTemplate
```ts
{
  name: string                     // "Home Loan Template"
  description: string
  fields: [{
    fieldName: string              // "Interest Rate"
    fieldKey: string               // "interestRate" (auto-slug)
    fieldType: 'text' | 'number' | 'boolean' | 'date' | 'select' | 'currency'
    defaultValue: any
    options: string[]              // for 'select' type only
    required: boolean
    order: number
  }]
  createdAt: number                // timestamp (Date.now())
  updatedAt: number                // timestamp
}
```

### LoanSubmission
```ts
{
  templateId: ObjectId             // ref FormTemplate
  name: string                     // "My Home Loan Scenario A"
  values: Map<string, any>         // { "interestRate": 3.5, "loanAmount": 250000 }
  createdAt: number                // timestamp
  updatedAt: number                // timestamp
}
```

### WidgetConfig
```ts
{
  dashboardId: string              // for now "default" (single dashboard)
  widgets: [{
    id: string                     // UUID
    type: 'tenure-plot'            // extensible: more types later
    loanSubmissionId: ObjectId     // mandatory - which loan this widget plots
    order: number
    // future: partPayment config will go here
  }]
  createdAt: number
  updatedAt: number
}
```

**Note:** All dates stored as timestamps (milliseconds since epoch). Date-type form field values also stored as timestamps.

---

## API Endpoints

### Templates
| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/templates` | List all templates |
| GET | `/api/templates/:id` | Get single template |
| POST | `/api/templates` | Create template |
| PUT | `/api/templates/:id` | Update template |
| DELETE | `/api/templates/:id` | Delete template |

### Loan Submissions
| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/loans` | List all submissions |
| GET | `/api/loans/:id` | Get single submission |
| POST | `/api/loans` | Save submission |
| PUT | `/api/loans/:id` | Update submission |
| DELETE | `/api/loans/:id` | Delete submission |

### Widget Configs
| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/widgets/:dashboardId` | Get widget config for a dashboard |
| PUT | `/api/widgets/:dashboardId` | Save/update widget config |

**Schema validation:** Before any write to MongoDB (POST/PUT), the server validates:
- Template: `name` is non-empty, `fields` array is non-empty, each field has valid `fieldName` and `fieldType`
- Submission: `templateId` exists in DB, `values` keys match the template's field keys
- Widget: each widget has a valid `loanSubmissionId` that exists in DB

---

## Key Component Behaviors

### Navbar
- shadcn NavigationMenu, dark grey background, orange active link
- Links: Templates, Compare Loans, Dashboard
- Responsive (hamburger on mobile)

### Templates Page (`/`)
- Grid of saved templates (shadcn Card, dark grey cards on black bg)
- Each card: name, field count, created date
- Actions: Use (-> `/form/:id`), Edit (open builder modal), Delete
- "+ New Template" button opens FormBuilderModal
- Spinner while loading

### Form Builder (Dialog)
1. shadcn Dialog with template name input + field list
2. Each field row: fieldName, FieldTypeSelector (shadcn Select), default value, required toggle, move up/down buttons
3. For `select` type: additional input for comma-separated options
4. Save -> validates -> POST/PUT `/api/templates` -> closes, refreshes

### Form Page (`/form/:templateId`)
- Loads template by ID (spinner while loading)
- Renders DynamicForm:
  - `text` -> shadcn Input
  - `number` -> shadcn Input type="number"
  - `currency` -> shadcn Input type="number" with $ prefix
  - `boolean` -> shadcn Checkbox
  - `date` -> shadcn DatePicker (calendar popover)
  - `select` -> shadcn Select
- Save button -> POST `/api/loans`
- List of previously saved submissions for this template below the form

### Compare Page (`/compare`)
- Two side-by-side LoanPanels (`grid-cols-1 md:grid-cols-2`)
- Each panel: template selector + saved submission selector dropdowns
- Renders filled form (read-only or editable)
- Highlights differences between panels

### Dashboard Page (`/dashboard`)
- **Top:** "Add Widget" button -> AddWidgetModal (pick widget type)
- **Widget grid:** responsive grid of WidgetContainers
- **Each WidgetContainer:**
  - Top: loan account selector (dropdown of saved LoanSubmissions) — **mandatory**
  - Content: the actual widget (e.g., TenurePlotWidget)
  - Actions: remove widget
- **TenurePlotWidget (placeholder for now):**
  - Recharts LineChart showing EMI payments over tenure (months)
  - X-axis: month number, Y-axis: amount
  - Lines: total EMI, principal portion, interest portion
  - Tooltip on hover: shows exact EMI amount, principal split, interest split for that month
  - Uses standard reducing-balance EMI formula from loan data
- Users can add the same widget type multiple times (e.g., tenure plot for different loans)
- Widget configs saved to DB via `/api/widgets`
- Spinner while widgets load

### Loan Calculation Utility (`loanCalculations.ts`)
```ts
// EMI = P * r * (1+r)^n / ((1+r)^n - 1)
// Where P = principal, r = monthly rate, n = total months

function calculateEMISchedule(principal: number, annualRate: number, tenureMonths: number) {
  // Returns array of { month, emi, principal, interest, balance } for each month
}
```

---

## Responsive Layout

- Navbar: full links on desktop, hamburger on mobile
- Templates page: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`
- Form page: centered, `max-w-2xl`
- Compare page: `grid-cols-1 md:grid-cols-2`
- Dashboard: widget grid `grid-cols-1 md:grid-cols-2`

---

## Implementation Order

### Phase 0: Prerequisites
- Set up MongoDB Atlas free tier (M0) at mongodb.com/atlas
- Get connection string, store in `server/.env`

### Phase 1: Scaffolding
- Create Vite + React + TypeScript client (`--template react-ts`)
- Configure Tailwind CSS v4 + shadcn/ui
- Set up custom theme (dark orange/grey/red/black colors, Inter font)
- Install React Router, Recharts
- Create Express + TypeScript server with Mongoose + dotenv
- Configure tsconfig with `"strict": false` or allow `any` via `noImplicitAny: false`
- Verify both run

### Phase 2: Backend API
1. `server/index.ts` - Express app, MongoDB connection, CORS
2. `server/models/FormTemplate.ts` - Schema with timestamp dates
3. `server/models/LoanSubmission.ts` - Schema with timestamp dates
4. `server/models/WidgetConfig.ts` - Widget layout schema
5. `server/routes/templates.ts` - CRUD with validation
6. `server/routes/loans.ts` - CRUD with schema validation
7. `server/routes/widgets.ts` - GET/PUT for widget configs
8. `server/middleware/errorHandler.ts`

### Phase 3: Frontend Foundation
1. `src/types/index.ts` - shared types
2. API client (`client.ts`, `templates.ts`, `loans.ts`, `widgets.ts`)
3. Add shadcn/ui components: Button, Input, Dialog, Select, Checkbox, Card, Table, NavigationMenu, Calendar, Popover
4. Spinner component
5. Navbar + React Router setup in App.tsx
6. TemplatesPage (card grid, loading state)

### Phase 4: Form Builder
1. FieldTypeSelector, FieldConfigurator (with move up/down), FieldList
2. FormBuilderModal (shadcn Dialog)
3. `useTemplates` hook
4. Wire to TemplatesPage

**Milestone: Create, edit, delete, and list form templates.**

### Phase 5: Form Renderer
1. `fieldTypes.ts` utility
2. DynamicField (shadcn components by type, DatePicker for dates)
3. DynamicForm
4. FormPage - load template, render form, save submission
5. `useLoanData` hook

**Milestone: Fill and save forms.**

### Phase 6: Loan Comparison
1. LoanPanel - template/submission selector + rendered form
2. ComparisonPage - two LoanPanels side by side
3. ComparePage route

**Milestone: Side-by-side loan comparison.**

### Phase 7: Dashboard + Widgets
1. `loanCalculations.ts` - EMI schedule calculator
2. TenurePlotWidget - Recharts LineChart with tooltip
3. WidgetContainer - loan selector + widget content
4. AddWidgetModal - pick widget type
5. DashboardPage - widget grid + add/remove
6. `useWidgets` hook + save to DB
7. DashboardPage route

**Milestone: Full working app with dashboard, configurable tenure plot widgets.**

---

## Verification

1. **Server**: `npm run dev` in `/server` - starts on port 3001
2. **Client**: `npm run dev` in `/client` - opens at localhost:5173
3. **End-to-end flow**:
   - Create a "Home Loan" template (fields: Loan Amount, Interest Rate %, Tenure Months)
   - Fill and save two loan submissions with different values
   - Compare them side by side on the Compare page
   - Go to Dashboard, add two tenure plot widgets, select different loans
   - Hover over chart to see EMI/principal/interest breakdown
   - Refresh page, verify everything persists
