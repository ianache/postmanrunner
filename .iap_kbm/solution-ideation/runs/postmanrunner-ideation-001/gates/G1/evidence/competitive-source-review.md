# G1 — Competitive source review
Reviewed 2026-12-17. Documentary evidence only; no runtime benchmark.
- Newman: https://github.com/postmanlabs/newman — folder selection, CSV/JSON iteration, environment variables.
- Postman CLI v12: https://learning.postman.com/docs/postman-cli/postman-cli-collections/postman-collection-run/ — repeated item selection by request/folder, local or cloud dataset views, SQL-backed data, local execution without sign-in for unlinked files.
- Postman Shared Vault: https://learning.postman.com/latest-v-12/docs/use/postman-vault/shared-vault-integrations — Enterprise security add-on, cloud resolution with HashiCorp AppRole for unattended CLI runs. This corrects any inference that Vault support is desktop-only; Local Vault and Shared Vault differ.
- Karate: https://docs.karatelabs.io/running-tests/tags/ — tag filtering and inheritance; https://docs.karatelabs.io/reusability/dynamic-scenarios/ — CSV/JSON and database-driven scenarios through Java interop.
## Differentiation
Neither SQL, Vault nor tag filtering alone is novel. Candidate value: combine inherited tags on existing Postman collections, independent test-case datapools, seeded iteration, and direct self-hosted Vault resolution with environment interpolation, without requiring cloud secret resolution. Exact parity for Excel, seeded selection and interpolation remains unconfirmed; no claim of competitor absence.
## Review outcome
Documentary exploration sufficient for problem framing, subject to human gate decision. Empirical value and compatibility remain hypotheses for G5. This operational supplement clarifies the immutable T01 evidence rather than editing its content after completion.
