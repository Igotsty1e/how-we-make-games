#!/usr/bin/env python3
"""Pull your own words out of Claude Code's session logs.

Claude Code writes every session to ~/.claude/projects/<project>/<session>.jsonl. Most of a log is tool output; this
keeps only what you typed, oldest first, without loading a log into memory. It reads and prints. It changes nothing and
sends nothing anywhere.

  python3 my_words.py --list                    projects, number of logs, size, dates
  python3 my_words.py mygame                    what you typed in projects whose folder name contains "mygame"
  python3 my_words.py mygame --grep "again|stop"   only messages that match (a regular expression, case ignored)
  python3 my_words.py mygame --since 2026-12-01
  python3 my_words.py mygame --count            how many messages, by day

Python 3.9 or later, no packages. Redirect the output to a file if you want to keep it, and mind where you put it:
a prompt can hold a password you once pasted.
"""
import argparse
import collections
import json
import os
import re
import sys
from pathlib import Path

LOGS = Path(os.environ.get("CLAUDE_CONFIG_DIR", Path.home() / ".claude")) / "projects"
LIMIT = 1_000_000  # a longer line is tool output or a pasted image, never something typed


def lines(path):
    """The log's lines one by one; a line over LIMIT is skipped in pieces, so a 1 GB log needs little memory."""
    with open(path, "rb") as f:
        while line := f.readline(LIMIT):
            if line.endswith(b"\n") or len(line) < LIMIT:
                yield line
            else:
                while (piece := f.readline(LIMIT)) and not piece.endswith(b"\n"):
                    pass


def typed(line):
    """(time, text) when the line is something a person typed, else None.

    There are two shapes. A message sent while Claude is idle is a "user" record. A message sent while Claude is working
    is an "attachment" record of the type "queued_command": look only for "user" and you lose those.
    """
    queued = b'"queued_command"' in line
    if not queued and (b'"user"' not in line or b'"tool_result"' in line):
        return None
    try:
        d = json.loads(line)
    except ValueError:
        return None
    if d.get("isSidechain") or d.get("isCompactSummary"):
        return None
    if d.get("type") == "user":
        record, text = d, d.get("message", {}).get("content")
    elif d.get("type") == "attachment" and d["attachment"].get("type") == "queued_command":
        record, text = d["attachment"], d["attachment"].get("prompt")
        if record.get("commandMode") != "prompt":
            return None
    else:
        return None
    # "origin" says who wrote it: a person, another agent, a finished background task. Older logs do not have it
    origin = record.get("origin") or {}
    if record.get("isMeta") or origin.get("kind", "human") != "human":
        return None
    if isinstance(text, list):
        text = "\n".join(b.get("text", "") for b in text if b.get("type") == "text")
    text = re.sub(r"<system-reminder>.*?</system-reminder>", "", text or "", flags=re.S).strip()
    # what is left in angle brackets is commands, their output and notices; the rest are the program's own lines
    if not text or text.startswith(("<", "[Request interrupted", "Caveat:", "This session is being continued")):
        return None
    return d.get("timestamp", "")[:16], text


def main():
    p = argparse.ArgumentParser(description="Your own words from Claude Code's session logs.")
    p.add_argument("project", nargs="?", default="", help="a part of the project's folder name")
    p.add_argument("--list", action="store_true", help="show the projects and stop")
    p.add_argument("--grep", help="only messages that match this regular expression")
    p.add_argument("--since", default="", help="YYYY-MM-DD")
    p.add_argument("--count", action="store_true", help="messages by day instead of the text")
    a = p.parse_args()

    logs = [f for f in LOGS.glob("*/*.jsonl") if a.project.lower() in f.parent.name.lower()]
    if not logs:
        sys.exit(f"no logs in {LOGS} for '{a.project}'")
    if a.list:
        by = collections.defaultdict(list)
        for f in logs:
            by[f.parent.name].append(f.stat())
        for name, st in sorted(by.items(), key=lambda x: -sum(s.st_size for s in x[1])):
            print(f"{sum(s.st_size for s in st) / 1e6:9.1f} MB  {len(st):4} logs  {name}")
        return

    want, found = re.compile(a.grep, re.I) if a.grep else None, {}
    for f in logs:
        for line in lines(f):
            m = typed(line)
            # a resumed or forked session repeats old messages: the same words at the same minute count once
            if m and m[0] >= a.since and (not want or want.search(m[1])):
                found[m] = f.parent.name
    if a.count:
        for day, n in sorted(collections.Counter(t[:10] for t, _ in found).items()):
            print(day, n)
        print("total", len(found))
        return
    for t, text in sorted(found):
        print(f"[{t}] {' '.join(text.split())}\n")


if __name__ == "__main__":
    main()
