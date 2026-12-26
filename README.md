# Tenant Workspace

A local multi-workspace data model with isolated records and tenant switching.

## Overview

Tenant separation is implemented at the data-model level for a demonstration. Browser storage has no security boundary and is not a production SaaS authorization system.

## Architecture

The frontend consists of semantic HTML, responsive CSS, and a JavaScript model. Pure state-management or validation functions are exported for automated tests. Browser event handlers interact directly with the rendered interface.

## Getting started

From the repository root:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000 in a modern browser. The app does not require npm dependencies.

## Project layout

| File | Purpose |
|---|---|
| index.html | Application layout |
| style.css | Responsive styling |
| tenant_repository.js | Core logic and interface handlers |
| test_tenant_repository.js | Automated model tests |

## Testing

```sh
node test_tenant_repository.js
```

The test suite validates the core domain logic independently of the browser. Browser interaction requires manual smoke testing.

## Limitations and extensions

Tenant separation is implemented at the data-model level for a demonstration. Browser storage has no security boundary and is not a production SaaS authorization system. Potential extensions include improved accessibility, end-to-end browser tests and a production backend when relevant.

## Advanced reporting dashboard

Filter and summarize records only for the selected workspace, identify repeated entries and export a scoped list of matches.

The additional report panel reads the application's current local state, processes it through an independent data analysis module, and offers an explicit JSON export. No external network requests are required by this feature.

Run both test suites:

    node test_tenant_repository.js
    node test_workspace_report.js

The advanced logic lives in workspace_report.js, the reproducible input in examples/scenario.json, and the independent verification in test_workspace_report.js.

The browser-side reporting events can additionally be verified with node test_ui.js. This test exercises the report generation and export controls through a minimal DOM adapter; real browser/device compatibility still requires manual testing.

## Domain-specific architecture

**Scoped duplicate inventory and query audit without cross-tenant data.** The independent `tenant_audit.js` analysis runs on the browser's current state and on the sample fixture, with results included under `engineeringAnalysis` in the reporting panel. No external services or dependencies are needed.

| Module | Responsibility |
|---|---|
| `tenant_repository.js` | Domain model and interactive application |
| `workspace_report.js` | JSON reporting and export orchestration |
| `tenant_audit.js` | Scoped duplicate inventory and query audit without cross-tenant data |
| `test_tenant_repository.js`, `test_workspace_report.js` | Core and report checks |
| `test_tenant_audit.js` | Domain behavior, integration and input immutability |
| `test_ui.js` | Browser report-controller verification |

Run the new analysis suite with `node test_tenant_audit.js`. The report panel exercises the same function directly in the browser.

## Local preview and report comparisons

Run `node preview_server.js 8000` and open http://127.0.0.1:8000. The loopback preview server serves an explicit asset allowlist and a health endpoint; it does not expose the repository directory. Report generation also maintains an in-memory, bounded history in `report_history.js`. Generate two reports to inspect added, removed and changed fields, including numerical deltas. The history is discarded on reload. `test_preview_server.js` exercises real HTTP requests and `test_report_history.js` verifies snapshot and diff behavior.
