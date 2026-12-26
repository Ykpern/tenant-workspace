# Tenant Workspace

[![Tests](https://github.com/Ykpern/tenant-workspace/actions/workflows/tests.yml/badge.svg)](https://github.com/Ykpern/tenant-workspace/actions/workflows/tests.yml)

A workspace should not show records that belong to a different selected workspace. This browser demonstration explores scoped CRUD and reporting without implying server-enforced tenant security.

## How it works

The repository groups local records by tenant name. The report searches only within the selected tenant. The scoped audit builds normalized counts and duplicate groups from that tenant's list and returns matching records without including other tenants' values.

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

## Getting started

**Requirements:** Node.js 22 and a modern browser. The repository has no third-party package installation step.

```sh
git clone https://github.com/Ykpern/tenant-workspace.git
cd tenant-workspace
```

Start the local preview server:

```sh
node preview_server.js 8000
```

Visit <http://127.0.0.1:8000>. Use the application controls or sample data as appropriate, select **Generate report** in the reporting panel and export the report as JSON. Generate a second report to inspect field-level changes.

The reporting function can also run directly against the fixture without a browser:

```sh
node -e "const {analyze}=require('./workspace_report.js'); console.log(JSON.stringify(analyze(require('./examples/scenario.json')),null,2))"
```

## Input and sample results

`state` maps tenant names to local text records, `tenant` selects the scope and `query` filters the selected records.

| Field | Shape in the fixture |
| --- | --- |
| `state` | object (2 keys) |
| `tenant` | string |
| `query` | string |

The shipped input in `examples/scenario.json` is reproduced below.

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

### What to look for in the report

The values below come from an actual local run of the shipped fixture. Arrays and long objects are summarized where necessary; the full command output contains every field. Timings, random IDs or platform-dependent measurements can vary.

| Result field | Meaning | Sample result |
| --- | --- | --- |
| `total` | Current tenant record count | `3` |
| `engineeringAnalysis.count` | Records examined in selected tenant | `3` |
| `engineeringAnalysis.duplicates` | Duplicate groups in that tenant | `[{"value": "build", "count": 2}]` |

The `engineeringAnalysis` section comes from `tenant_audit.js`. It uses the assumptions described in the implementation notes above.

### Experiment

Create records with distinct names under two workspace labels, switch between them and inspect the selected report.

## Repository map

| File or directory | Responsibility |
| --- | --- |
| [`tenant_repository.js`](tenant_repository.js) | List and filter selected tenant. |
| [`workspace_report.js`](workspace_report.js) | Parse the current scenario and assemble the primary and independent reports. |
| [`tenant_audit.js`](tenant_audit.js) | Inspect scoped duplicate records. |
| [`examples/scenario.json`](examples/scenario.json) | Reproducible input used by the report and tests. |
| `index.html` / `style.css` | Browser interface and responsive styling. |
| `report_history.js` | Bounded in-memory report snapshots and field-level diff. |
| `preview_server.js` | Loopback preview with a static asset allowlist and health endpoint. |
| `test_*` | Standalone core tests plus scenario, analysis and integration verification. |
| `.github/workflows/tests.yml` | CI commands for the repository. |

## Preview and report history

The preview server binds to loopback and serves a fixed set of application files. `GET /api/health` provides a simple local health response. The application runs in the browser, where the reporter keeps a bounded history of up to ten snapshots in memory and computes added, removed or changed fields (including numeric deltas). The history is discarded on page reload.

## Tests

The scenario and `tenant_audit.js` tests check sample-specific behavior, the merged report and preservation of the input. The report-controller test uses a minimal DOM adapter, while the preview-server test makes real loopback HTTP requests. Report-history tests verify snapshots and field differences.

A regression check from [`test_tenant_audit.js`](test_tenant_audit.js) pins the following sample expectations (excerpt):

```javascript
assert.equal(result.count,3);
assert.equal(result.duplicates[0].count,2);
assert.ok(!JSON.stringify(result).includes("Confidential"));
```

Run the same standalone test scripts configured in GitHub Actions:

```sh
node test_tenant_repository.js
node test_workspace_report.js
node test_ui.js
node test_tenant_audit.js
node test_preview_server.js
node test_report_history.js
```

## Scope and trade-offs

Browser-side scoping is not a security boundary. The demo does not implement authentication, authorization or a backend tenant isolation guarantee.
