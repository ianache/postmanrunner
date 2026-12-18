# D08 — Certified recovery
Run: https://github.com/ianache/postmanrunner/actions/runs/50193598647
Certified SHA: ae9a9679d489e3b4164ca88b27f2955408d07cac
All four workflows and six jobs passed. Evidence job 154797220049 verified five downloaded ZIP digests against GitHub metadata and 13 extracted files with sha256sum -c. Manifest artifact 17179788596, SHA256 4d45dfc5895e48cc266a3d6fdd5f0e7f1504fed1059d379171ef05aff0e7d910.
| Artifact | ID | Verified SHA256 |
|---|---|---|
| EXP-01 | 17180003166 | 171a58206ce8c0e6bcfd80a83fb235011c9fd1eb7dbd776c06e92ab14c7b53b4 |
| EXP-06 | 17181445599 | 9be63a3fb82a737c5c269892a2993d9d3e29cf969f79dae34de3066b36c3ba7f |
| Integration | 17181146710 | 27d105639d36a494f0225e413c24fa4e6892b921e93495a894a4657ad2a84d93 |
| Hardening | 17180024153 | dc259d230b5b09645ed51f200a953e46d7a1244133199630c14315188b2a68d4 |
| Smoke | 17178899813 | baa30443fecf5b8d3755a452b04d064404d8ba6727a30d36f34b886a556873b9 |
D08 closed for this recovery scope. Residual risks in d08-recovery.md remain: historical Faker semantics, isolated Newman audit, restricted Vault dev scope, leakage coverage. G5 remains CONDITIONAL; no human approval or production certification implied. New experiments not covered by this run.
