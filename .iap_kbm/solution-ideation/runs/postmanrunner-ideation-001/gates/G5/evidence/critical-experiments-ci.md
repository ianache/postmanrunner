# Critical experiments — CI evidence

Run: https://github.com/ianache/postmanrunner/actions/runs/50058307715
Trigger commit: 61437f1c2f11b58b517eec571a580bf2ef9beefb

Runtime job 154322210870: completed success; corpus script and artifact upload succeeded. Script enforces 20/20 expected assertion outcomes. EXP-01 passes the implemented corpus; broader compatibility is not established.

Vault job 154322210447: completed success; isolated 12-test unittest probe and artifact upload succeeded. This is partial EXP-06 evidence, not full security acceptance. Missing integrated runtime injection, expiry, egress isolation, comprehensive artifact canary scan and TLS validation. Artifact contents not independently downloaded in this review.

G5 remains CONDITIONAL. Other experiments not tested. Transitive lockfile pending.
