# D08 recovery evidence (interim)
Verified successful runs: hardening 50193095166, critical 50193102476, integration 50193108109, smoke 50193115540. Five jobs successful. Candidate npm audit zero, facade 24/24, restricted integration six checks, Vault probe twelve tests. Runs use successive commits, not common SHA.
## Artifact registry digests (GitHub metadata, not independently recomputed)
- 17180272946 sha256:e54900d7cdc43f83af6f4e60fbd98e9f573893ead1c6bb2568592b8f6ecce7ab
- 17180334561 sha256:591a29fddeb2b15cdece682159a1313f5f0821c6ed09954ff1d78c5db9074d82
- 17180112487 sha256:919c2d5e1c8a4fa1d3d019dfddb466677f2f9464bd137fe1760f714acdff8adf
- 17179303880 sha256:b3e54d543522b392349f4a33a09c19c48d0bd5dd9cf8a3023021c0bcbcde132d
- 17181155340 sha256:0befe1626fa45ff509715d6e07b366663728d4354646a24235ff451578fc2371
## Residual risks
Historical Faker semantic parity not established; image provider changed, phone formats and suffix distributions differ. Newman reference is separately installed and not covered by candidate audit. Vault dev mode and restricted script-free integration are not production assurance; TLS and isolation tested separately. Secret scanning does not prove absence of all leakage. Common SHA certification and independent archive digest verification pending. EXP-02/03/04/05/07/08/09 remain open. G5 CONDITIONAL; no approval implied.
