import base64, pathlib, subprocess, sys, tempfile, unittest

SCAN = str(pathlib.Path(__file__).with_name('leak-scan.py'))
SECRET = 'synthetic-canary-0123456789'
REGISTER = "import os,sys,base64;s=%r;open(os.environ['CANARY_FILE'],'a').write(s+'\\n');" % SECRET

def scan(code, *extra):
    with tempfile.TemporaryDirectory() as directory:
        return subprocess.run([sys.executable, SCAN, '--result', directory + '/r.json', *extra, '--', sys.executable, '-c', code], capture_output=True, text=True)

class LeakScan(unittest.TestCase):
    def assertLeak(self, run):
        self.assertEqual(run.returncode, 1)
        self.assertIn('secret found', run.stdout)
        for text in (run.stdout, run.stderr):
            self.assertNotIn(SECRET, text)
            self.assertNotIn(base64.b64encode(SECRET.encode()).decode().rstrip('='), text)
    def test_clean_passes(self):
        run = scan(REGISTER + "print('ok')")
        self.assertEqual(run.returncode, 0)
        self.assertIn('ok', run.stdout)
    def test_stdout(self): self.assertLeak(scan(REGISTER + "print(s)"))
    def test_stderr_base64(self): self.assertLeak(scan(REGISTER + "print(base64.b64encode(s.encode()).decode(),file=sys.stderr)"))
    def test_hex(self): self.assertLeak(scan(REGISTER + "print(s.encode().hex())"))
    def test_report_file(self):
        with tempfile.TemporaryDirectory() as directory:
            self.assertLeak(scan(REGISTER + "open(%r,'w').write(s)" % (directory + '/report.json'), '--report', directory))
    def test_no_canaries_fails_closed(self): self.assertEqual(scan("print('ok')").returncode, 1)
    def test_probe_failure_propagates(self): self.assertEqual(scan(REGISTER + "sys.exit(3)").returncode, 3)

if __name__ == '__main__':
    unittest.main(verbosity=2)
