import hashlib
import json
import os
from pathlib import Path

root = Path("evidence")
integrated = root / "g5-integrated"
def load(name):
    return json.loads((integrated / name).read_text())
assert load("exp02.json")["selected"] == 10
assert load("exp03.json")["median"] >= .30
assert len(load("exp03.json")["pairs"]) == 10
assert load("exp05.json")["repetitions"] == 20
context = load("exp07.json")
assert all(context[k] == 3 for k in ("contexts", "deniedCrossContext", "invalidContexts"))
assert load("report-validation.json")["correlated"] == 18
assert load("report-validation.json")["negative_checks"] == 5
cases = load("teardown-failures.json")["cases"]
assert {c["kind"] for c in cases} == {"assertion", "runtime"}
assert all(c["observed"] and c["teardown"] for c in cases)
assert (integrated / "allure-report/index.html").stat().st_size > 0
assert (root / "g5-probes/EXPERIMENT_SHA").read_text().strip() == os.environ["GITHUB_SHA"]
files = [{"path": str(p.relative_to(root)), "bytes": p.stat().st_size, "sha256": hashlib.sha256(p.read_bytes()).hexdigest()} for p in sorted(root.rglob("*")) if p.is_file()]
Path("evidence-manifest.json").write_text(json.dumps({"sha": os.environ["GITHUB_SHA"], "run_id": os.environ["GITHUB_RUN_ID"], "files": files, "scope": "integrated acceptance checks; independent archive digest verification and human validation separate"}, indent=2))
