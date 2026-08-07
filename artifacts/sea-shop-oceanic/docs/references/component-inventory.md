# Sea-Shop Oceanic component inventory

Source: existing `artifacts/sea-shop/src/components/ui/` library, with usage
evidence from `artifacts/sea-shop/src/`. The source uses shadcn/Radix-style
primitives themed by Sea-Shop's ocean-blue/gold CSS tokens. Product cards,
headers, footers, admin layouts, and data-fetching compositions are app-owned
and intentionally excluded.

| Family | Reference | Evidence | Chunk | Status |
| --- | --- | --- | --- | --- |
| Button | `components/button.md` | Used across storefront, auth, checkout, and admin actions | Pilot | implemented |
| Card | `components/card.md` | Used for product, checkout, dashboard, and grouped content surfaces | Pilot | implemented |
| Badge | `components/badge.md` | Used for catch labels, roles, statuses, and promotions | Pilot | implemented |
| Input | `components/input.md` | Used in search, auth, filters, checkout, and admin forms | Pilot | implemented |
| Alert | `components/alert.md` | Used for inline feedback and destructive messaging | Pilot | implemented |
| Form fields | `components/form-fields.md` | Label, textarea, field, input-group, input-otp | 2 | pending |
| Selection | `components/selection.md` | Checkbox, radio-group, select, slider, switch, toggle, toggle-group | 2 | pending |
| Navigation | `components/navigation.md` | Tabs, breadcrumb, pagination, navigation-menu, menubar, sidebar | 2 | pending |
| Overlays | `components/overlays.md` | Dialog, alert-dialog, drawer, sheet, popover, hover-card, tooltip | 3 | pending |
| Data display | `components/data-display.md` | Avatar, table, accordion, collapsible, carousel, item, empty, aspect-ratio | 3 | pending |
| Feedback | `components/feedback.md` | Progress, skeleton, spinner, toast, sonner | 3 | pending |
| Structure | `components/structure.md` | Separator, scroll-area, resizable, calendar, command, context-menu | 4 | pending |
| Charts | `components/charts.md` | Chart primitives for admin analytics | 4 | pending |

Dependencies are the existing Radix primitives, class-variance-authority,
Tailwind utility conventions, and Sea-Shop's generated token theme.