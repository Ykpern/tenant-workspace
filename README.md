# Tenant Workspace

A workspace should not show records that belong to a different selected workspace. This browser demonstration explores scoped CRUD and reporting without implying server-enforced tenant security.

[![Tests](https://github.com/Ykpern/tenant-workspace/actions/workflows/tests.yml/badge.svg)](https://github.com/Ykpern/tenant-workspace/actions/workflows/tests.yml)

## Review only one tenant's duplicate records

Tenant A has two Build records and Review. Tenant B has a separate example value. The scoped report counts three A records, finds one duplicate group and never includes B's records in that result.

| Evidence in report | Observed value |
| --- | --- |
| Current tenant record count (`total`) | `3` |
| Records examined in selected tenant (`engineeringAnalysis.count`) | `3` |
| Duplicate groups in that tenant (`engineeringAnalysis.duplicates`) | `[{"value": "build", "count": 2}]` |

`state` maps tenant names to local text records, `tenant` selects the scope and `query` filters the selected records.

Input from [`examples/scenario.json`](examples/scenario.json):

```json
{
  "state": {
    "A": [
      "Build",
      "Build",
      "Review"
    ],
    "B": [
      "Confidential example"
    ]
  },
  "tenant": "A",
  "query": "build"
}
```

## Scope before normalization

The repository groups local records by tenant name. The report searches only within the selected tenant. The scoped audit builds normalized counts and duplicate groups from that tenant's list and returns matching records without including other tenants' values.

Apply tenant selection before building normalized counts so cross-tenant records cannot affect the selected result. This local prototype illustrates data scoping, not a server-side authorization boundary.

### Selected workspace scope and duplicate audit

The audit reads only the chosen browser-side workspace. The diagram explains data selection, not server-enforced security isolation.

```mermaid
flowchart TD
    A["Workspace map, selected tenant and query"] --> B{"Own property exists for tenant?"}
    B -->|No| C["Return zero-count empty result"]
    B -->|Yes| D{"Selected value is array?"}
    D -->|No| X["Reject malformed workspace"]
    D -->|Yes| E["Read only selected record list"]
    E --> F["Normalize labels and count duplicate groups"]
    E --> G["Filter current list by query"]
    F --> H["Retain counts above one"]
    G --> I["Matching records"]
    H --> J["Scoped audit result"]
    I --> J
    C --> J
```

### Source paths

| Module | Responsibility | Code entry points |
| --- | --- | --- |
| [`tenant_repository.js`](tenant_repository.js) | List and filter selected tenant | `add`, `list`, `remove`, `initialize` |
| [`workspace_report.js`](workspace_report.js) | Tenant-only report (scenario orchestration) | `baseAnalyze`, `analyze`, `readData` |
| [`tenant_audit.js`](tenant_audit.js) | Inspect scoped duplicate records | `inspect` |

## Boundaries of the checks

Browser-side scoping is not a security boundary. The demo does not implement authentication, authorization or a backend tenant isolation guarantee.

## Reproduce this review

**Runtime:** Node.js 22 and a modern browser; no npm installation required.

```sh
git clone https://github.com/Ykpern/tenant-workspace.git
cd tenant-workspace
node preview_server.js 8000
```

Open <http://127.0.0.1:8000>, use the application controls and select **Generate report** in the reporting panel. For a direct terminal run of the sample:

```sh
node -e "const {analyze}=require('./workspace_report.js'); console.log(JSON.stringify(analyze(require('./examples/scenario.json')),null,2))"
```

## Verification and regression cases

[`test_tenant_audit.js`](test_tenant_audit.js) checks the sample invariants, including:

```javascript
assert.equal(result.count,3);
assert.equal(result.duplicates[0].count,2);
assert.ok(!JSON.stringify(result).includes("Confidential"));
```

Commands in [GitHub Actions](.github/workflows/tests.yml):

```sh
node test_tenant_repository.js
node test_workspace_report.js
node test_ui.js
node test_tenant_audit.js
node test_preview_server.js
node test_report_history.js
```

## Change a validation case

Create records with distinct names under two workspace labels, switch between them and inspect the selected report.

## Report snapshots

Generate another report after editing a scenario. [`report_history.js`](report_history.js) compares changed, added and removed fields, including numeric deltas. Ten in-memory snapshots maximum; reload clears them. [`preview_server.js`](preview_server.js) serves [`index.html`](index.html), [`style.css`](style.css) and `GET /api/health`.
