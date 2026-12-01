"""Temporary diagnostic branch only; no product settings or test data are changed."""

import io
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import time
import zipfile


def command(*args):
    try:
        result = subprocess.run(args, capture_output=True, text=True, timeout=10)
        return {"exit": result.returncode, "stdout": result.stdout, "stderr": result.stderr}
    except (OSError, subprocess.TimeoutExpired) as error:
        return {"unavailable": str(error)}


def memory():
    paths = ["/proc/meminfo", "/proc/pressure/memory", "/proc/self/cgroup"]
    cgroups = {Path("/sys/fs/cgroup")}
    try:
        for line in Path("/proc/self/cgroup").read_text().splitlines():
            if line.startswith("0::"):
                cgroups.add(Path("/sys/fs/cgroup") / line[3:].lstrip("/"))
    except OSError:
        pass
    for root in cgroups:
        paths.extend(str(root / name) for name in ("memory.current", "memory.peak", "memory.max", "memory.events"))
    result = {"utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}
    for path in paths:
        try:
            result[path] = Path(path).read_text()
        except OSError as error:
            result[path] = str(error)
    # comm excludes command arguments, URLs, tokens and environment variables.
    result["rss"] = command("ps", "-eo", "pid,ppid,rss,comm", "--sort=-rss")
    return result


def scrub_text(text, secrets):
    for secret in secrets:
        text = text.replace(secret, "[REDACTED]")
    return re.sub(r"(?i)\bBearer\s+[A-Za-z0-9._~+/=-]+", "Bearer [REDACTED]", text)


SENSITIVE = re.compile(r"(?i)(authorization|cookie|password|secret|token|private.?key)")


def scrub(value, secrets):
    if isinstance(value, dict):
        header = bool(SENSITIVE.search(str(value.get("name", ""))))
        return {key: "[REDACTED]" if SENSITIVE.search(key) or (header and key == "value")
                else scrub(item, secrets) for key, item in value.items()}
    if isinstance(value, list):
        return [scrub(item, secrets) for item in value]
    return scrub_text(value, secrets) if isinstance(value, str) else value


def sanitize_bytes(data, secrets):
    try:
        text = data.decode("utf-8")
    except UnicodeDecodeError:
        # Preserve only image evidence, never opaque binary profiles/databases.
        if data.startswith((b"\x89PNG\r\n\x1a\n", b"\xff\xd8\xff")):
            return data
        return None
    try:
        return (json.dumps(scrub(json.loads(text), secrets)) + "\n").encode()
    except (ValueError, TypeError):
        pass
    lines = []
    for line in text.splitlines():
        try:
            lines.append(json.dumps(scrub(json.loads(line), secrets)))
        except (ValueError, TypeError):
            lines.append(scrub_text(line, secrets))
    return ("\n".join(lines) + "\n").encode()


def sanitize(root):
    # Generated test-only tokens are used solely for redaction, never copied.
    credentials = Path(".hyperion-e2e/credentials.json")
    secrets = []
    if credentials.exists():
        values = json.loads(credentials.read_text())
        secrets = [value for key, value in values.items() if SENSITIVE.search(key) and isinstance(value, str) and value]
    out = root / "sanitized"
    out.mkdir(parents=True, exist_ok=True)
    manifest = {"copied": [], "omittedBinaryMembers": []}
    sources = [(path, Path("metrics") / path.name) for path in (root / "raw").glob("*")]
    sources += [(path, Path("webkit") / path.relative_to("test-results/webkit"))
                for name in ("trace.zip", "error-context.md") for path in Path("test-results/webkit").rglob(name)]
    sources += [(path, Path("screenshots") / path.name) for path in Path("test-results").glob("*.png")]
    for source, relative in sources:
        if not source.is_file() or source.is_symlink():
            continue
        target = out / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        if source.suffix == ".zip":
            buffer = io.BytesIO()
            with zipfile.ZipFile(source) as original, zipfile.ZipFile(buffer, "w", zipfile.ZIP_DEFLATED) as cleaned:
                for member in original.infolist():
                    if member.is_dir():
                        continue
                    data = sanitize_bytes(original.read(member), secrets)
                    if data is None:
                        manifest["omittedBinaryMembers"].append(str(relative) + ":" + member.filename)
                    else:
                        cleaned.writestr(member.filename, data)
            target.write_bytes(buffer.getvalue())
        else:
            data = sanitize_bytes(source.read_bytes(), secrets)
            if data is None:
                continue
            target.write_bytes(data)
        manifest["copied"].append(str(relative))
    (out / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")


if __name__ == "__main__":
    mode, destination = sys.argv[1:]
    path = Path(destination)
    if mode == "sample":
        with path.open("w") as output:
            deadline = time.monotonic() + 1200
            while time.monotonic() < deadline:  # Bounded to 20 minutes plus one sample.
                output.write(json.dumps(memory()) + "\n")
                output.flush()
                time.sleep(2)
    elif mode == "snapshot":
        result = memory()
        result["system"] = command("uname", "-a")
        result["image"] = {name: os.environ.get(name) for name in ("ImageOS", "ImageVersion")}
        result["cpu"] = command("lscpu")
        result["shm"] = command("df", "-h", "/dev/shm")
        result["packages"] = command("dpkg-query", "-W", "-f=${Package} ${Version}\n")
        result["kernel"] = command("dmesg", "--level=err,warn")
        path.write_text(json.dumps(result, indent=2) + "\n")
    elif mode == "sanitize":
        sanitize(path)
    else:
        raise SystemExit("Unknown diagnostic mode")
