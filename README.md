# Email Console

A small 3-screen React console for an email-sending platform. The app uses one shell, one design language, and one lifted message store so a message queued from Compose appears immediately in Activity.

**Stack:** React 19 · TypeScript · Vite · Tailwind CSS v4 · shadcn/ui · react-hook-form · Zod · Recharts · Vitest

## Setup

```bash
npm install
npm run dev
```

Build, lint, and test:

```bash
npm run build
npm run lint
npm run test
```

## Screens

- **Overview** : KPI cards, delivery funnel with drop-off percentages, and weekly sending-volume chart (code-split Recharts).
- **Compose** : single/bulk mode, CSV import for bulk recipients, category priority hint, template-driven subject/body, live variable preview, Zod validation, optimistic queue, toast, redirect to Activity.
- **Activity** : URL-synced search + status filters, virtualized table, relative timestamps, keyboard-accessible rows, status chips, empty states, bounced reason, and Sheet drawer with timeline.

## Stretch goals implemented

| Feature | Implementation |
|---------|----------------|
| URL-synced filters | `/activity?status=Queued&q=john` via `useSearchParams` + debounced search |
| CSV bulk recipients | Import CSV with `email` column or single-column list |
| Relative timestamps | `formatRelativeTime` with live tick in table + drawer |
| Virtualized Activity list | `@tanstack/react-virtual` in `ActivityTable` |

## Decisions

- **State:** `MessageProvider` at app root; fixtures validated at load with Zod.
- **Forms:** `react-hook-form` + `zodResolver(composeFormSchema)` in `useComposeForm`; send logic in `buildMessageFromForm`.
- **UI:** shadcn/ui + Tailwind for a consistent, professional console aesthetic.
- **Chart:** Recharts lazy-loaded in `VolumeChart` to reduce initial bundle size.
- **IDs:** `uuid` for message IDs.
- **Sample data:** `{{coupon}}` omitted intentionally to demo missing-variable warnings.

## Trade-offs

- Messages are in-memory only (lost on refresh).
- Bulk send creates one aggregate Activity row (documented).
- URL search debounces 300ms; browser back may not sync the search input until clear/remount.
- Virtualized rows use a CSS grid layout instead of a native `<table>` for reliable row positioning.

## Tests

Unit tests cover template rendering, bulk/CSV parsing, message filtering, compose schema validation, and message building:

```bash
npm run test
```

## More time

- E2E tests (Playwright) for compose → activity flow and drawer keyboard behavior.
- Persist messages to `localStorage` or an API(to store in db).
- Per-recipient bulk rows with batch ID grouping.
- Full CSV column mapping UI.
