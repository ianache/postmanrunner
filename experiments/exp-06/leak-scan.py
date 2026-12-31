"""Run a probe and fail if any of its secrets appears outside the authorized destination.

The probe appends one secret per line to $CANARY_FILE. After it exits, its stdout and
stderr, the given report files and the given container logs are searched for every
secret in plain, base64, URL-encoded and hex form. Output is replayed only when clean.
"""
import argparse, base64, json, os, pathlib, subprocess, sys, tempfile, urllib.parse

def variants(value):
    raw = value.encode()
    out = {value, urllib.parse.quote(value, safe=''), raw.hex(), raw.hex().upper()}
    for encoded in (base64.b64encode(raw), base64.urlsafe_b64encode(raw)):
        out.add(encoded.decode().rstrip('='))
    return out

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--result', required=True)
    parser.add_argument('--report', action='append', default=[])
    parser.add_argument('--container', action='append', default=[])
    parser.add_argument('command', nargs=argparse.REMAINDER)
    args = parser.parse_args()
    command = args.command[1:] if args.command[:1] == ['--'] else args.command
    with tempfile.TemporaryDirectory() as directory:
        canary_file = pathlib.Path(directory) / 'canaries'
        run = subprocess.run(command, capture_output=True, env={**os.environ, 'CANARY_FILE': str(canary_file)})
        canaries = sorted(set(canary_file.read_text().split())) if canary_file.exists() else []
    if not canaries:
        print('leak-scan: probe registered no canaries; failing closed (exit %d)' % run.returncode)
        return 1
    sources = {'stdout': run.stdout, 'stderr': run.stderr}
    for report in args.report:
        path = pathlib.Path(report)
        files = sorted(p for p in path.rglob('*') if p.is_file()) if path.is_dir() else [path]
        for file in files:
            sources[str(file)] = file.read_bytes()  # a missing report fails the scan
    for name in args.container:
        logs = subprocess.run(['docker', 'logs', name], capture_output=True, check=True)
        sources['container:' + name] = logs.stdout + logs.stderr
    needles = [v.encode() for c in canaries for v in variants(c)]
    leaked = sorted(name for name, body in sources.items() if any(n in body for n in needles))
    if leaked:
        # Never replay captured output or print secret values here.
        print('leak-scan: secret found in ' + ', '.join(leaked))
        return 1
    sys.stdout.buffer.write(run.stdout)
    sys.stderr.buffer.write(run.stderr)
    summary = {'canaries': len(canaries), 'sources': len(sources), 'leaks': 0, 'probe_exit': run.returncode}
    pathlib.Path(args.result).write_text(json.dumps(summary))
    print('leak-scan: ' + json.dumps(summary))
    return run.returncode

if __name__ == '__main__':
    sys.exit(main())
