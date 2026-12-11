"""Builds a test deck: python3 test/make_deck.py out.pptx [slides] [label]

100 slides with titles, notes on every third slide, a picture on every tenth,
slide 7 hidden, a jump link from slide 2 to slide 50, two sections and a custom show.
These cover the parts keepSlides() has to clean up.
"""
import io
import sys
import zipfile

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.util import Inches, Pt

out = sys.argv[1]
count = int(sys.argv[2]) if len(sys.argv) > 2 else 100
label = sys.argv[3] if len(sys.argv) > 3 else "v1"


def png(color):
    """A tiny solid PNG without Pillow."""
    import struct
    import zlib

    w, h = 64, 36
    raw = b"".join(b"\x00" + bytes(color) * w for _ in range(h))
    def chunk(tag, data):
        c = struct.pack(">I", len(data)) + tag + data
        return c + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(raw)) + chunk(b"IEND", b""))


prs = Presentation()
prs.slide_width, prs.slide_height = Inches(13.333), Inches(7.5)
for i in range(1, count + 1):
    layout = prs.slide_layouts[0 if i == 1 else 1]
    s = prs.slides.add_slide(layout)
    s.shapes.title.text = f"Folie {i}: Thema {chr(65 + (i - 1) % 26)} ({label})"
    if i > 1:
        body = s.placeholders[1].text_frame
        body.text = f"Kernaussage für Folie {i}"
        p = body.add_paragraph()
        p.text = "Zweiter Punkt mit Umlauten: äöüß & <Zeichen>"
    if i % 3 == 0:
        s.notes_slide.notes_text_frame.text = f"Sprechernotiz zu Folie {i}"
    if i % 10 == 0:
        s.shapes.add_picture(io.BytesIO(png((40 + i, 90, 160))), Inches(9), Inches(5), Inches(3.5))
    tb = s.shapes.add_textbox(Inches(0.5), Inches(6.8), Inches(4), Inches(0.4))
    tb.text_frame.text = f"{i} / {count}"
    tb.text_frame.paragraphs[0].runs[0].font.size = Pt(12)
    tb.text_frame.paragraphs[0].runs[0].font.color.rgb = RGBColor(0x66, 0x66, 0x66)

# hidden slide 7
if count >= 7:
    prs.slides[6]._element.set("show", "0")

# jump link slide 2 -> slide 50
if count >= 50:
    src, dst = prs.slides[1], prs.slides[49]
    run = src.shapes.add_textbox(Inches(8), Inches(0.3), Inches(4), Inches(0.5)).text_frame.paragraphs[0].add_run()
    run.text = "Zu Folie 50"
    rid = src.part.relate_to(dst.part, "http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide")
    rPr = run._r.get_or_add_rPr()
    from lxml import etree
    ns = "http://schemas.openxmlformats.org/drawingml/2006/main"
    h = etree.SubElement(rPr, f"{{{ns}}}hlinkClick")
    h.set("{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id", rid)
    h.set("action", "ppaction://hlinksldjump")

prs.save(out)

# sections + custom show are not in python-pptx: patch presentation.xml
with zipfile.ZipFile(out) as z:
    files = {n: z.read(n) for n in z.namelist()}
pres = files["ppt/presentation.xml"].decode()
import re
ids = re.findall(r'<p:sldId id="(\d+)" r:id="(rId\d+)"/>', pres)
half = len(ids) // 2
sec = lambda name, part, sid: (f'<p14:section name="{name}" id="{{{sid}}}"><p14:sldIdLst>'
                               + "".join(f'<p14:sldId id="{i}"/>' for i, _ in part) + "</p14:sldIdLst></p14:section>")
ext = ('<p:extLst><p:ext uri="{521415D9-36F7-43E2-AB2F-B90AF26B5E84}">'
       '<p14:sectionLst xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main">'
       + sec("Teil A", ids[:half], "11111111-1111-1111-1111-111111111111")
       + sec("Teil B", ids[half:], "22222222-2222-2222-2222-222222222222")
       + "</p14:sectionLst></p:ext></p:extLst>")
show = ('<p:custShowLst><p:custShow name="Kurzfassung" id="0"><p:sldLst>'
        + "".join(f'<p:sld r:id="{r}"/>' for _, r in ids[:3]) + "</p:sldLst></p:custShow></p:custShowLst>")
# schema order: ... notesSz, smartTags?, embeddedFontLst?, custShowLst?, photoAlbum?, custDataLst?, kinsoku?, defaultTextStyle?, modifyVerifier?, extLst?
pres = re.sub(r"(<p:notesSz[^>]*/>)", r"\1" + show, pres, count=1)
pres = pres.replace("</p:presentation>", ext + "</p:presentation>")
files["ppt/presentation.xml"] = pres.encode()
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    for n, data in files.items():
        z.writestr(n, data)
print(out, len(ids), "slides")
