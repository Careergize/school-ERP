# Frontend verification

Baseline after npm ci passed npm run build and 15 Node tests. Final npm run build and npm run build:demo passed. npm test passed 18 tests. No lint or type-check scripts are configured.

The existing offline catalog smoke test lists each resource and resolves sample references. New tests cover enrollment and duplicate enrollment, absence alerts, meal billing, partial payments, overpayment rejection, receipt reversal, stock exhaustion, timetable collision, mark limits and publication transitions, negative pay, campus isolation, backup round trip and parent access restrictions.

Outstanding checks include browser rendering, console, keyboard and mobile interactions, direct routes, refresh, print output, complete financial reconciliation, concurrent changes, capacity boundaries and large data performance. Service tests do not certify browser flows. The demo uses synchronous JSON storage and generic seed values in several modules. See FRONTEND_FEATURE_MATRIX.md for missing features.

## Files

Modified src/main.jsx, src/lib/demo.js, src/features/dashboard/Dashboard.jsx, src/features/improvement/Improvement.jsx, src/features/resources/RecordEditor.jsx and src/features/resources/ResourcePage.jsx.

Added src/lib/operations.js, src/features/Operations.jsx, src/features/operations.css, src/features/resources/Roster.jsx, tests/operations.test.js, FRONTEND_FEATURE_MATRIX.md, DEMO_WORKFLOW_GUIDE.md, BACKEND_INTEGRATION_PLAN.md and FRONTEND_TEST_REPORT.md.

Retained the React shell, login and API adapter, original resource routes, dashboard options, student ID cards, academic improvement, invoices and manual receipts, fleet, facilities, activities, reports, audit and Sara. Backend compatibility has not been exercised against a running server.
