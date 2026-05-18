"""
Convert TIPI XLSX to a compact JSON file for the Simulador COMEX.
Builds FULL composite descriptions by concatenating parent hierarchy levels.
"""
import openpyxl
import re
import json

INPUT = r"C:\Users\Hiago\Downloads\tipi.xlsx"
OUTPUT = r"C:\Users\Hiago\Desktop\SIMULADOR COMEX\src\data\tipiNCM.json"

wb = openpyxl.load_workbook(INPUT, read_only=True)
ws = wb.active

# Patterns for each hierarchy level
pat_chapter  = re.compile(r"^\d{2}$")           # e.g. "01"
pat_heading  = re.compile(r"^\d{2}\.\d{2}$")    # e.g. "01.01"
pat_sub4     = re.compile(r"^\d{4}\.\d$")       # e.g. "0101.2"
pat_sub5     = re.compile(r"^\d{4}\.\d{2}$")    # e.g. "0101.21"
pat_sub7     = re.compile(r"^\d{4}\.\d{2}\.\d$")# e.g. "0102.29.1"
pat_item     = re.compile(r"^\d{4}\.\d{2}\.\d{2}$")  # e.g. "0101.21.00"

def clean_desc(raw):
    """Remove leading dashes/spaces used for hierarchy indentation."""
    return re.sub(r"^[-–—\s]+", "", (raw or "").strip()).rstrip()

# Context stack: track parent descriptions at each level
ctx = {
    "chapter": "",
    "heading": "",
    "sub4": "",
    "sub5": "",
    "sub7": "",
}

ncms = []

for row in ws.iter_rows(values_only=True):
    code = str(row[0] or "").strip()
    desc_raw = clean_desc(str(row[2] or ""))

    # Update context at each hierarchy level
    if pat_chapter.match(code):
        ctx["chapter"] = desc_raw
        ctx["heading"] = ""
        ctx["sub4"] = ""
        ctx["sub5"] = ""
        ctx["sub7"] = ""
        continue

    if pat_heading.match(code):
        ctx["heading"] = desc_raw
        ctx["sub4"] = ""
        ctx["sub5"] = ""
        ctx["sub7"] = ""
        continue

    if pat_sub4.match(code):
        ctx["sub4"] = desc_raw
        ctx["sub5"] = ""
        ctx["sub7"] = ""
        continue

    if pat_sub5.match(code):
        ctx["sub5"] = desc_raw
        ctx["sub7"] = ""
        continue

    if pat_sub7.match(code):
        ctx["sub7"] = desc_raw
        continue

    if not pat_item.match(code):
        continue

    # Build composite description for 8-digit item
    item_desc = desc_raw

    # Check if the item description is generic ("Outros", "Outras", "Outro", etc.)
    generic_words = {"outros", "outras", "outro", "outra", "os demais", "as demais"}
    is_generic = item_desc.lower().rstrip(" .") in generic_words

    # Build full description from hierarchy
    parts = []
    # Always start with heading (the 4-digit position is the core product description)
    if ctx["heading"]:
        parts.append(ctx["heading"].rstrip("."))

    # Add sub-levels if they add meaningful context
    for level in ["sub4", "sub5", "sub7"]:
        val = ctx[level]
        if val and val.lower().rstrip(" .") not in generic_words:
            parts.append(val.rstrip("."))

    if is_generic and parts:
        # For generic items, use parent context + "Outros/Outras"
        full_desc = " — ".join(parts) + " — " + item_desc
    elif parts and item_desc.lower() != parts[-1].lower():
        # For specific items, prepend heading for context if different
        # But if the item desc is already the same as heading, don't duplicate
        heading_prefix = parts[0] if parts else ""
        if heading_prefix and not item_desc.lower().startswith(heading_prefix[:15].lower()):
            full_desc = heading_prefix + " — " + item_desc
        else:
            full_desc = item_desc
    else:
        full_desc = item_desc

    # Parse IPI rate
    ipi_raw = str(row[3] or "").strip()
    if ipi_raw == "NT":
        ipi = "NT"
    elif ipi_raw == "" or ipi_raw == "None":
        ipi = 0
    else:
        try:
            ipi = float(ipi_raw.replace(",", "."))
        except ValueError:
            ipi = ipi_raw

    ncms.append({
        "code": code,
        "desc": full_desc,
        "ipi": ipi,
    })

wb.close()

# Write compact JSON
with open(OUTPUT, "w", encoding="utf-8") as f:
    json.dump(ncms, f, ensure_ascii=False, separators=(",", ":"))

print(f"Done! Extracted {len(ncms)} NCMs to {OUTPUT}")

# Statistics
generic_count = sum(1 for n in ncms if n["desc"].lower().rstrip(" .") in {"outros", "outras", "outro", "outra"})
has_dash = sum(1 for n in ncms if " — " in n["desc"])
print(f"Generic-only descriptions (bad): {generic_count}")
print(f"Descriptions with hierarchy context: {has_dash}")
print(f"Samples:")
for i in [0, 10, 50, 100, 200, 500, 1000, 5000]:
    if i < len(ncms):
        print(f"  [{i}] {ncms[i]['code']}: {ncms[i]['desc']}")
