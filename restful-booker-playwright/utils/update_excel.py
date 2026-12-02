#!/usr/bin/env python3
"""
Fill Actual Result, Status and Remarks in the test-case Excel file from the
Playwright JSON report (reports/results.json).

Each Playwright test title starts with the Test Case ID (e.g. "TC_04_Contact_ValidSubmit - ..."),
which is how results are matched to rows in the Excel sheet.

Usage (from the project root, after `npx playwright test`):
    python utils/update_excel.py
    python utils/update_excel.py --excel test-cases/Test_Cases.xlsx --results reports/results.json
Requires: pip install openpyxl
"""
import argparse
import json
import re
import shutil
import sys
from pathlib import Path

from openpyxl import load_workbook

ANSI = re.compile(r"\x1b\[[0-9;]*m")
ID_RE = re.compile(r"^(TC_\d+_[A-Za-z0-9_]+)")


def walk(suites, file_hint=""):
    """Yield (spec_file, spec, test) for every test in the JSON report."""
    for suite in suites:
        file_name = suite.get("file") or file_hint
        for spec in suite.get("specs", []):
            for test in spec.get("tests", []):
                yield file_name, spec, test
        yield from walk(suite.get("suites", []), file_name)


def error_summary(result):
    errors = result.get("errors") or ([result["error"]] if result.get("error") else [])
    if not errors:
        return "Test failed (no error message captured)."
    text = ANSI.sub("", errors[0].get("message", ""))
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    summary = " ".join(lines[:3])
    return summary[:350] + ("..." if len(summary) > 350 else "")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--excel", default="test-cases/Test_Cases.xlsx")
    ap.add_argument("--results", default="reports/results.json")
    ap.add_argument("--sheet", default="Test Cases")
    args = ap.parse_args()

    excel, results = Path(args.excel), Path(args.results)
    if not results.exists():
        sys.exit(f"Results file not found: {results}. Run `npx playwright test` first.")
    if not excel.exists():
        sys.exit(f"Excel file not found: {excel}")

    report = json.loads(results.read_text(encoding="utf-8"))
    outcomes = {}
    for file_name, spec, test in walk(report.get("suites", [])):
        m = ID_RE.match(spec["title"])
        if not m:
            continue
        runs = test.get("results", [])
        last = runs[-1] if runs else {}
        status = test.get("status")  # expected | unexpected | flaky | skipped
        duration = (last.get("duration") or 0) / 1000
        project = test.get("projectName", "")
        remark = f"Automated: {Path(file_name).name} | {project} | {duration:.1f}s"
        if status == "expected":
            outcomes[m.group(1)] = ("Pass", None, remark)
        elif status == "flaky":
            outcomes[m.group(1)] = ("Pass", None, remark + f" | passed on retry #{last.get('retry', 1)}")
        elif status == "skipped":
            outcomes[m.group(1)] = ("Skipped", "Test was skipped.", remark)
        else:
            outcomes[m.group(1)] = (
                "Fail",
                error_summary(last),
                remark + " | see reports/html (screenshot/trace in reports/artifacts)",
            )

    shutil.copy(excel, excel.with_suffix(".bak.xlsx"))  # safety copy
    wb = load_workbook(excel)
    ws = wb[args.sheet]
    cols = {str(c.value).strip(): c.column for c in ws[1] if c.value}
    id_c, exp_c = cols["Test Case ID"], cols["Expected Result"]
    act_c, st_c, rem_c = cols["Actual Result"], cols["Status"], cols["Remarks"]

    updated, seen = 0, set()
    for row in range(2, ws.max_row + 1):
        tc_id = ws.cell(row, id_c).value
        if tc_id not in outcomes:
            continue
        status, failure, remark = outcomes[tc_id]
        expected = ws.cell(row, exp_c).value or ""
        if status == "Pass":
            actual = f"As expected - {expected}"
        else:
            actual = f"Not as expected - {failure}"
        ws.cell(row, act_c).value = actual
        ws.cell(row, st_c).value = status
        ws.cell(row, rem_c).value = remark
        seen.add(tc_id)
        updated += 1
    wb.save(excel)

    missing = sorted(set(outcomes) - seen)
    passed = sum(1 for k in seen if outcomes[k][0] == "Pass")
    failed = sum(1 for k in seen if outcomes[k][0] == "Fail")
    print(f"Updated {updated} rows in {excel}  (Pass: {passed}, Fail: {failed})")
    if missing:
        print("WARNING - results with no matching row in the Excel file:", ", ".join(missing))


if __name__ == "__main__":
    main()
