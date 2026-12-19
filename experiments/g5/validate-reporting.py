import copy
import json
import sys
import unittest
import xml.etree.ElementTree as ET
from pathlib import Path

def validate(events, junit, allure):
    expected = {e["id"]: e["status"] for e in events}
    if len(expected) != 18 or len(events) != 18:
        raise ValueError("invalid event count or duplicate")
    if any(e["teardown"] is not True for e in events):
        raise ValueError("missing teardown")
    if list(expected.values()).count("failed") != 3 or list(expected.values()).count("passed") != 15:
        raise ValueError("invalid status distribution")
    root = ET.fromstring(junit)
    cases = root.findall("testcase")
    actual = {c.attrib["name"]: "failed" if c.find("failure") is not None else "passed" for c in cases}
    if root.tag != "testsuite" or root.get("tests") != "18" or root.get("failures") != "3" or len(cases) != 18 or actual != expected:
        raise ValueError("JUnit mismatch")
    if len(allure) != 18 or {a["uuid"]: a["status"] for a in allure} != expected:
        raise ValueError("Allure mismatch")
    for a in allure:
        if a["name"] != a["uuid"] or a["stage"] != "finished" or type(a["start"]) is not int or type(a["stop"]) is not int or a["stop"] < a["start"]:
            raise ValueError("invalid Allure fields")

def main():
    directory = Path(sys.argv[1])
    events = json.loads((directory / "exp08.json").read_text())["events"]
    junit = (directory / "junit.xml").read_text()
    allure = [json.loads(p.read_text()) for p in sorted(directory.glob("*-result.json"))]
    validate(events, junit, allure)
    class Negative(unittest.TestCase):
        def test_duplicate(self):
            with self.assertRaises(ValueError):
                validate(events + [events[0]], junit, allure)
        def test_missing(self):
            with self.assertRaises(ValueError):
                validate(events, junit, allure[:-1])
        def test_status(self):
            changed = copy.deepcopy(allure)
            changed[0]["status"] = "broken"
            with self.assertRaises(ValueError):
                validate(events, junit, changed)
        def test_xml(self):
            with self.assertRaises(ET.ParseError):
                validate(events, "<invalid", allure)
        def test_teardown(self):
            changed = copy.deepcopy(events)
            changed[0]["teardown"] = False
            with self.assertRaises(ValueError):
                validate(changed, junit, allure)
    result = unittest.TextTestRunner(verbosity=2).run(unittest.defaultTestLoader.loadTestsFromTestCase(Negative))
    if not result.wasSuccessful():
        raise SystemExit(1)
    (directory / "report-validation.json").write_text(json.dumps({"correlated":18,"negative_checks":result.testsRun,"scope":"structural and cross-report validation; Allure CLI separate"}, indent=2))
if __name__ == "__main__":
    main()
