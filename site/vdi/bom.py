"""Refresh the D1 workbook with python3 site/vdi/bom.py (XlsxWriter 3)."""
import csv
import io
import zipfile
from pathlib import Path
import xlsxwriter

base = Path(__file__).resolve().parent
with zipfile.ZipFile(base / "VDI-D1.zip") as kit:
    def rows(name):
        return list(csv.DictReader(io.StringIO(kit.read(name).decode("utf-8-sig"))))

    for name in ("Parts.csv", "Materials.csv", "Connections.csv"):
        assert kit.read(name) == (base / name).read_bytes(), name
    parts, materials = rows("Parts.csv"), rows("Materials.csv")
    grams = {r["STL"][:-4]: float(r["Estimate g"]) for r in rows("Slicing.csv")}
    assert all("STL/" + r["ID"] + ".stl" in kit.namelist() for r in parts)
    assert set(grams) == {p["ID"] for p in parts}
    assert sum(int(p["Print qty"]) for p in parts) == int(materials[0]["Qty"]) == 26

wb = xlsxwriter.Workbook(base / "VDI-D1-BOM.xlsx")
wb.set_properties({"title": "F-14B(U) | VDIG-R D1 bill of materials", "author": "SnapPanel"})
ink, teal, amber = "#15383B", "#026958", "#995018"
url = "https://robgrady.github.io/snappanel/vdi/"
def style(bg, fg=ink, size=11, **opts):
    return wb.add_format(dict(font_name="Calibri", font_size=size, bg_color=bg, font_color=fg,
                              valign="vcenter", text_wrap=True, **opts))

title = style(ink, "#FFFFFF", 18, bold=True, indent=1)
subtitle = style("#DFF1EB", size=11, indent=1)
caution = style("#FFF1DF", amber, 11, indent=1)
head = style(teal, "#FFFFFF", 11, bold=True, indent=1)
link = style("#E1F0EA", teal, 11, underline=True, bold=True, align="center")
total = style(ink, "#FFFFFF", bold=True, align="center", num_format="0.0")
qty = style(ink, "#FFFFFF", bold=True, align="center")
styles = []
for bg in ("#FFFFFF", "#EFF4F5"):
    styles.append(dict(text=style(bg, indent=1), label=style(bg, bold=True, indent=1),
                       number=style(bg, teal, bold=True, align="center"),
                       mass=style(bg, align="center", num_format="0.0"),
                       wait=style(bg, amber, bold=True, indent=1)))

def sheet(name, label, widths, description, warning, columns, count, color=teal):
    ws = wb.add_worksheet(name)
    ws.hide_gridlines(2)
    ws.set_tab_color(color)
    ws.set_landscape()
    ws.set_paper(9)
    ws.fit_to_pages(1, 1)
    ws.set_margins(.25, .25, .4, .45)
    ws.set_footer("&LSnapPanel   /   F-14B(U)     •     Unpowered prototype&R&D     •     &P / &N")
    for col, width in enumerate(widths):
        ws.set_column(col, col, width)
    last = len(widths)-1
    for i, (text, fmt, height) in enumerate([
        (label, title, 37), (description, subtitle, 32), (warning, caution, 32)]):
        ws.merge_range(i, 0, i, last, text, fmt)
        ws.set_row(i, height)
    ws.set_row(3, 25)
    ws.write_row(3, 0, columns, head)
    ws.freeze_panes(4, 1)
    ws.autofilter(3, 0, 3 + count, last)
    return ws

def line(ws, i, values, kinds, height=31):
    ws.set_row(i, height)
    for col, (value, k) in enumerate(zip(values, kinds, strict=True)):
        ws.write(i, col, value, styles[i%2][k])

def links(ws, i, groups):
    ws.set_row(i, 28)
    for start, end, text, path in groups:
        if end > start:
            ws.merge_range(i, start, i, end, "", link)
        ws.write_url(i, start, url+path, link, text)
    ws.print_area(0, 0, i, groups[-1][1])

ws = sheet("Bench", "01    /    VDIG-R D1     •     Bill of materials for one VDI", [24, 11, 24, 57, 22],
           "Start here   /   Print 26 pieces from 16 designs on the Print list. Use the D1 template for the four M3 points on a flat, supported test plate.",
           "Unpowered bench trial only. Check screw lengths and head clearance on the first print. The HSD, sight, cockpit bracket and powered electronics are outside this bill.",
           ["Item", "Qty", "Specification", "Installation notes", "Stage"], 11)
bench = [
    ("Filament", "250 g", "Generic PLA", "Allow at least 250 g for the printed parts. Reprints and gauges may need more.", "Print"),
    ("Visor and back", 4, "M2.5 × 30 mm", "Include four M2.5 nuts. Check the head seats flat through the visor and rear stack.", "Trial length"),
    ("Face hardware", 16, "M2 × 12 mm", "Include 16 M2 nuts. Use four sets each for 04, 05, 06 and 09.", "Trial length"),
    ("Sill hardware", 2, "M2 × 20 mm", "Include two M2 nuts. Fit 03 through 02 and 01.", "Trial length"),
    ("Panel bolts", 4, "M3 × 10 mm", "Match the final thread engagement to the insulating supports.", "Trial length"),
    ("Bench supports", 4, "M3 × 55 mm tall", "Use insulating standoffs and matching foot fasteners. Choose the fasteners for your test plate.", "Bench"),
    ("Test plate", 1, "Flat, supported", "Supply a bench surface for the four standoffs. Check the template scale before drilling.", "Bench"),
    ("Board gauge", 1, "SP24-A-fit.stl", "Separate SnapPanel PCB package. The board gauge replaces the electronics during a fit check.", "Optional"),
    ("Board hardware", 2, "Insulated M3 × 18 mm", "Include two nuts. Fit through 13, the 14 spacers and board gauge. Check display clearance.", "Optional"),
    ("Display gauge", 1, "121 × 122 × 8 mm", "Maximum envelope. Use paper or foam card with 6 mm corner radii.", "Optional"),
    ("Label film", 1, "A4 sheet", "Use page 2 of the template for the legend artwork.", "Optional"),
]
assert [b[1] for b in bench[1:6]+bench[7:]] == [int(materials[j]["Qty"]) for j in (2,3,4,6,7,8,5,9,10)]
for i, row in enumerate(bench, 4):
    line(ws, i, row, ("label", "number", "text", "text", "text"), 35)
links(ws, 15, [(0,1,"D1 fit kit","VDI-D1.zip"), (2,2,"Build guide","Guide.pdf"),
               (3,3,"Mounting template and legends","Template.pdf"), (4,4,"PCB package","../pcb/")])

ws = sheet("Print list", "02    /    D1 print list     •     One complete set", [25,10,25,14,14,58],
           "Use STL or bed-oriented 3MF files from the same D1 kit. Each row represents one file. Print the quantity shown in that row.",
           "Slicer estimates only   /   A1 with a 0.4 mm nozzle, 0.2 mm layers and Generic PLA. Totals use the underlying estimates before rounding. No waste allowance is included.",
           ["Design", "Qty", "X × Y × Z (mm)", "g each", "g total", "Part function and fit check"], len(parts))
weight = 0
for i, part in enumerate(parts, 4):
    key = part["ID"]
    q = int(part["Print qty"])
    dims = " × ".join(f"{float(part[a+' mm']):g}" for a in "XYZ")
    g = grams[key]
    weight += q*g
    line(ws, i, [key, q, dims, g, "", part["Role"]],
         ("label","number","text","mass","mass","text"), 27)
    ws.write_formula(i, 4, f"=B{i+1}*D{i+1}", styles[i%2]["mass"], q*g)
assert 188 < weight < 190
ws.set_row(20, 26)
ws.write(20, 0, "Full set", qty)
ws.write_formula(20, 1, "=SUM(B5:B20)", qty, 26)
ws.merge_range(20, 2, 20, 3, "PLA estimate (g)", qty)
ws.write_formula(20, 4, "=SUM(E5:E20)", total, weight)
ws.write(20, 5, "16 designs   /   26 pieces   /   250 g minimum allowance", qty)
links(ws, 21, [(0,1,"D1 fit kit","VDI-D1.zip"), (2,4,"Parts CSV","Parts.csv"), (5,5,"Build guide","Guide.pdf")])

ws = sheet("Future electronics", "03    /    Working version     •     Hold for design review", [25,10,27,58,21],
           "These are planning quantities only. The intended interface uses a soldered SP24-A board and two separate WAGO 231 connections to the rig.",
           "Do not order from this sheet. Confirm the display, controls, cable clearances, drivers, power and pin assignments before preparing a powered bill.",
           ["Item", "Qty", "Reference", "Open work", "Status"], 8, amber)
future = [
    ("SP24-A", "Verify mounting and rear clearance. This passive board replaces the gauge."),
    ("231-608", "Keep D8-A and D8-B distinct. Verify keying, conductor size and termination."),
    ("231-108/037-000", "Verify part identity, polarity and fit with the selected panel plug."),
    ("Concentric", "Measure shaft, bushing and travel. BARO SET and VDI CONT have no assigned inputs."),
    ("Normally open", "Measure the body, travel and illumination. Check both legends independently."),
    ("Donor pending", "Measure active area, housing, mounting, cable bend and cooling.")
]
for i, (material, (ref, note)) in enumerate(zip(materials[11:], future, strict=True), 4):
    line(ws, i, (material["Item"], int(material["Qty"]), ref, note, material["Status"]),
         ("label","number","text","text","wait"), 44)
for i, (part, ref, note) in enumerate([
        ("Lighting", "Drivers and optics", "Choose light sources and diffusion. Confirm second key legends and indicator outputs."),
        ("Harness", "Wire and protection", "Measure cable runs and service loops. Verify controller, power and return paths before wiring.")], 10):
    line(ws, i, (part, "TBD", ref, note, "Open"), ("label","number","text","text","wait"), 44)
links(ws, 12, [(0,1,"Connections CSV","Connections.csv"), (2,2,"Materials CSV","Materials.csv"),
               (3,3,"D1 kit with pad and indicator maps","VDI-D1.zip"), (4,4,"3D model","")])
wb.close()
