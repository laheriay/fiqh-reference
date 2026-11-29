"""Run the ORIGINAL v0.1.4 retrieve.py against the same fixtures as the JS port.

Usage: python3 -I parity_harness.py <path/to/retrieve.py> <fixtures.json> <cases.json>
Network is replaced by a dict lookup; nothing leaves the machine.
"""
import importlib.util
import json
import os
import sys

os.environ["FIQH_REFERENCE_CACHE"] = "off"
spec = importlib.util.spec_from_file_location("retrieve", sys.argv[1])
retrieve = importlib.util.module_from_spec(spec)
spec.loader.exec_module(retrieve)

with open(sys.argv[2], encoding="utf-8") as fh:
    SOURCES = json.load(fh)


def fake_fetch(url):
    if url not in SOURCES:
        raise ValueError(f"HTTP 404 {url}")
    return SOURCES[url].encode("utf-8")


retrieve.fetch = fake_fetch
with open(sys.argv[3], encoding="utf-8") as fh:
    cases = json.load(fh)

out = []
for case in cases:
    retrieve.data.cache_clear()
    try:
        if case["op"] == "search":
            r = retrieve.search(case["school"], case["query"], case.get("start", 1), case.get("count", 1), case.get("limit", 8))
            out.append({"ok": True, "ids": [m["entry_id"] for m in r["matches"]], "match_count": r["match_count"]})
        elif case["op"] == "passage":
            r = retrieve.passage(case["school"], case["shard"], case["entry_id"])
            out.append({"ok": True, "arabic": r["arabic"], "url": r["url"]})
        else:
            row = retrieve.passage(case["school"], case["shard"], case["entry_id"])
            r = retrieve.verify(row, case["quote"])
            out.append({"ok": True, "printed_volume": r["printed_volume"], "printed_page": r["printed_page"],
                        "digital_part": r["digital_part"], "digital_page_index": r["digital_page_index"], "quote": r["quote"]})
    except (ValueError, KeyError, OSError) as exc:
        out.append({"ok": False, "error": str(exc)})
print(json.dumps(out, ensure_ascii=False))
