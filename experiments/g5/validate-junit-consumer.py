from pathlib import Path
import sys
from junitparser import JUnitXml, Failure

directory = Path(sys.argv[1])
report = JUnitXml.fromfile(str(directory / "junit.xml"))
cases = list(report)
assert len(cases) == 18
assert len({case.name for case in cases}) == 18
assert sum(any(isinstance(r, Failure) for r in case.result) for case in cases) == 3
assert sum(not case.result for case in cases) == 15
print("JUnit consumer: 18 cases, 15 passed, 3 failed")
