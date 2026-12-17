# Postman Runner — Solution Ideation

Status: draft / pending approval

## Vision
Hybrid CLI runner compatible with Postman collections, supporting selective and data-driven API functional testing in CI/CD. Hybrid execution is proposed, not approved.

## Capability catalog
| ID | Capability | Proposed scope |
|---|---|---|
| CAP-01 | Postman collection v2.1 import | MVP |
| CAP-02 | Folder and request tags via sidecar metadata | MVP |
| CAP-03 | Tag inheritance | MVP |
| CAP-04 | Boolean tag expressions | MVP |
| CAP-05 | Independent test cases with ordered steps | MVP |
| CAP-06 | Datapool definition and validation | MVP |
| CAP-07 | Sequential iteration | MVP |
| CAP-08 | Seeded random and shuffle iteration | MVP |
| CAP-09 | Variable injection | MVP |
| CAP-10 | Dependencies and teardown | MVP |
| CAP-11 | JSON and JUnit reports | MVP |
| CAP-12 | Allure results | MVP |
| CAP-13 | Concurrent execution | Later |
| CAP-14 | Multi-source datapools: CSV, Excel, JSON, YAML, relational DB | Files MVP; DB later, pending approval |
| CAP-15 | Synthetic data | Later |
| CAP-16 | Cartesian and pairwise strategies | Later |
| CAP-17 | Secret providers: Vault KV v2, token, AppRole, JWT/OIDC, redaction, memory cache | MVP candidate |
| CAP-18 | Execution context: CLI, environment, profiles, interpolation and precedence | MVP |

## Architecture candidate
Node.js/TypeScript orchestration over Postman Runtime and Collection SDK. Alternatives: Newman wrapper (simpler but less control), independent HTTP engine (greater compatibility risk). Components: collection loader, tag selector, planner, datapool adapters, iteration strategies, context resolver, secret providers, runtime adapter, sanitized reporters.

## Data and execution semantics
Use stable collection item references; inherit folder tags; validate boolean filters and dependencies before execution. A test case iteration runs its ordered steps with one data record. Sequential and shuffle stop at exhaustion by default; random uses replacement and a recorded seed. Record source version and record IDs without exposing sensitive values. Snapshot loading is proposed; lazy and refresh policies are later candidates. Database adapters use read-only credentials, bounded queries and timeouts.

## Context and secrets
Example reference: `vault:secret/${env}/microservicio1/client_secret`. PSR interpolates `${env}` from execution context, then resolves mount `secret`, path `qa/microservicio1` and field `client_secret` via KV v2 GET `/v1/secret/data/qa/microservicio1`. Postman receives `{{client_secret}}` through explicit binding. Proposed precedence: CLI > OS environment > profile > project config > defaults. Validate missing variables, cycles and path segments. Separate Vault authentication credentials from test variables. Use TLS, least privilege, environment-specific policies, short-lived credentials, in-memory caching and fail closed. Never persist resolved secrets; sanitize reports and logs, restrict script trust and network destinations. Production destructive execution disabled by default. No real secrets or internal endpoints in repository.

## CLI examples (proposed)
`psr run --var env=qa --tags "smoke AND NOT destructive"`

## CI/CD
Validate and plan; execute; generate Allure; publish sanitized metrics. Preserve distinct failure categories and JUnit integration. Verify GitLab 14.x authentication compatibility before selecting JWT/OIDC.

## Open decisions and validation
Approve hybrid execution, MVP boundaries, tag dependency semantics, variable collision rules, Vault reference grammar and authentication priorities. PoC must verify Postman scripting, iterationData, dynamic control flow, secret isolation and report redaction. No implementation or compatibility validation has been performed.
