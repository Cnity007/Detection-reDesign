import sys
from pathlib import Path
from xml.sax.saxutils import quoteattr, escape

OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent / 'detection-redesign.drawio'

# Visual style aligned with nrel-engine.drawio
S = {
    'page': 'rounded=1;whiteSpace=wrap;html=1;arcSize=18;fillColor=#F5F5F5;strokeColor=#9E9E9E;fontColor=#161616;',
    'hub': 'rounded=1;whiteSpace=wrap;html=1;arcSize=18;fillColor=#F1FADF;strokeColor=#4C7A00;strokeWidth=2;fontColor=#161616;',
    'live': 'rounded=1;whiteSpace=wrap;html=1;arcSize=18;fillColor=#FDECEC;strokeColor=#E5383F;strokeWidth=2;fontColor=#161616;',
    'win': 'rounded=1;whiteSpace=wrap;html=1;arcSize=18;fillColor=#FFFFFF;strokeColor=#4C7A00;strokeWidth=2;dashed=1;dashPattern=6 4;fontColor=#161616;',
    'ext': 'rounded=1;whiteSpace=wrap;html=1;arcSize=18;fillColor=#FFFFFF;strokeColor=#757575;strokeWidth=2;dashed=1;dashPattern=1 3;fontColor=#161616;',
    'ipc': 'rounded=1;whiteSpace=wrap;html=1;arcSize=18;fillColor=#E8F4FD;strokeColor=#1E88E5;strokeWidth=2;fontColor=#161616;',
    'cut': 'rounded=1;whiteSpace=wrap;html=1;arcSize=18;fillColor=#F5F5F5;strokeColor=#BDBDBD;strokeWidth=1;dashed=1;dashPattern=2 2;fontColor=#9E9E9E;',
    'start': 'rounded=1;whiteSpace=wrap;html=1;arcSize=50;fillColor=#D2FF6A;strokeColor=#4C7A00;strokeWidth=1.5;fontColor=#141414;',
    'end': 'rounded=1;whiteSpace=wrap;html=1;arcSize=50;fillColor=#FFFFFF;strokeColor=#161616;strokeWidth=2;fontColor=#161616;',
    'dec': 'rhombus;whiteSpace=wrap;html=1;fillColor=#FFF2CC;strokeColor=#D6B656;fontColor=#161616;',
    'err': 'rounded=1;whiteSpace=wrap;html=1;arcSize=18;fillColor=#FDECEC;strokeColor=#E5383F;strokeWidth=1.5;fontColor=#161616;',
    'note': 'text;html=1;align=left;verticalAlign=top;whiteSpace=wrap;fontColor=#5C5C58;fontSize=12;',
    'title': 'text;html=1;align=left;verticalAlign=middle;fontSize=22;fontStyle=1;fontColor=#161616;',
}

E = {
    'e': 'edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;endArrow=block;endFill=1;strokeColor=#424242;fontSize=11;fontColor=#5C5C58;labelBackgroundColor=#FFFFFF;',
    'g': 'edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;endArrow=block;endFill=1;strokeColor=#4C7A00;dashed=1;fontSize=11;fontColor=#4C7A00;labelBackgroundColor=#FFFFFF;',
    'r': 'edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;endArrow=block;endFill=1;strokeColor=#E5383F;dashed=1;fontSize=11;fontColor=#C8262D;labelBackgroundColor=#FFFFFF;',
    'b': 'edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;endArrow=block;endFill=1;strokeColor=#1E88E5;dashed=1;fontSize=11;fontColor=#1565C0;labelBackgroundColor=#FFFFFF;',
}


def label(t, s=''):
    v = '<b>' + escape(t) + '</b>'
    if s:
        v += '<br><font style="font-size:11px" color="#5C5C58">' + escape(s) + '</font>'
    return v


class Page:
    def __init__(self, name, pid, pw=1880, ph=980):
        self.name, self.pid, self.cells, self.n = name, pid, [], 0
        self.pw, self.ph = pw, ph

    def nid(self):
        self.n += 1
        return f'{self.pid}-{self.n}'

    def node(self, kind, x, y, w, h, t, s='', raw=None):
        i = self.nid()
        v = raw if raw is not None else label(t, s)
        self.cells.append(
            f'<mxCell id="{i}" value={quoteattr(v)} style="{S[kind]}" vertex="1" parent="1">'
            f'<mxGeometry x="{x}" y="{y}" width="{w}" height="{h}" as="geometry"/></mxCell>'
        )
        return i

    def edge(self, a, b, lbl='', kind='e', extra='', pts=None):
        i = self.nid()
        p = ''
        if pts:
            p = '<Array as="points">' + ''.join(f'<mxPoint x="{x}" y="{y}"/>' for x, y in pts) + '</Array>'
        self.cells.append(
            f'<mxCell id="{i}" value={quoteattr(escape(lbl))} style="{E[kind]}{extra}" edge="1" parent="1" source="{a}" target="{b}">'
            f'<mxGeometry relative="1" as="geometry">{p}</mxGeometry></mxCell>'
        )

    def xml(self):
        return (
            f'<diagram id="{self.pid}" name={quoteattr(self.name)}>'
            f'<mxGraphModel dx="1450" dy="920" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" '
            f'fold="1" page="1" pageScale="1" pageWidth="{self.pw}" pageHeight="{self.ph}" math="0" shadow="0">'
            f'<root><mxCell id="0"/><mxCell id="1" parent="0"/>'
            + ''.join(self.cells)
            + '</root></mxGraphModel></diagram>'
        )


def draw_flows(p, flows, start_y=12, fn0=0):
    NW, NH, DH, GAP = 195, 68, 98, 46
    oy = start_y
    fn = fn0
    for name, note, nodes in flows:
        fn += 1
        p.node('title', 20, oy, 1780, 34, '', raw=escape(f'Flow {fn}: {name}'))
        p.node('note', 20, oy + 32, 1800, 36, '', raw=escape(note))
        MY = oy + 92 + (DH - NH) / 2
        BY = MY + NH + 90
        ids, cx = [], []
        for i, nd in enumerate(nodes):
            x = 20 + i * (NW + GAP)
            hh = DH if nd[0] == 'dec' else NH
            ids.append(p.node(nd[0], x, MY + (NH - hh) / 2, NW, hh, nd[1], nd[2]))
            cx.append(x + NW / 2)
        depth = 0
        hasb = False
        for i, nd in enumerate(nodes):
            br = nd[3] if len(nd) > 3 else None
            if i < len(nodes) - 1:
                p.edge(ids[i], ids[i + 1], br[0] if br else '', extra='exitX=1;exitY=0.5;entryX=0;entryY=0.5;')
            if br:
                hasb = True
                yes, no, k, t, s, to = br
                b = p.node(k, cx[i] - NW / 2, BY, NW, NH, t, s)
                ek = 'r' if k == 'err' else ('b' if k == 'ipc' else 'e')
                p.edge(ids[i], b, no, ek, extra='exitX=0.5;exitY=1;entryX=0.5;entryY=0;')
                if to is not None:
                    ly = BY + NH + 28 + depth * 22
                    depth += 1
                    if to == i:
                        p.edge(b, ids[i], 'ลองอีกครั้ง' if k == 'err' else 'วนกลับ', ek,
                               extra='exitX=0.8;exitY=0;entryX=0.8;entryY=1;')
                    elif len(nodes[to]) > 3:
                        lx = cx[to] - NW / 2 - 18
                        p.edge(b, ids[to], 'กลับไป' if to < i else 'ไปต่อ', ek,
                               extra='exitX=0.5;exitY=1;entryX=0;entryY=0.5;',
                               pts=[(cx[i], ly), (lx, ly), (lx, MY + NH / 2)])
                    else:
                        off = 12 if to < i else -12
                        p.edge(b, ids[to], 'กลับไป' if to < i else 'ไปต่อ', ek,
                               extra=f'exitX=0.5;exitY=1;entryX={0.5 + off / NW};entryY=1;',
                               pts=[(cx[i], ly), (cx[to] + off, ly)])
        bottom = (BY + NH + 28 + depth * 22) if hasb else (MY + NH)
        oy = bottom + 64
    p.ph = max(p.ph, int(oy + 40))
    return fn


pages = []

# ==============================================================================
# Page 1: UI Screen Map (Top-Bar + Overlay Studio 3-Pane Editor + TM Sync)
# ==============================================================================
p = Page('1 UI map · Detection reDesign', 'ui', pw=1860, ph=940)
pages.append(p)
p.node('title', 20, 12, 1450, 40, '', raw='NREL Detect (reDesign) · Top-Bar Navigation + Monitor Freeze-on-Edit + Overlay Studio Editor')

W, H = 235, 64
OY = 68
B = {
    'tm':      ('ext',  20, 290, 'Tournament Manager', 'nrel-tournament.exe · เจ้าของ Assets'),
    'tma':     ('page', 20, 410, 'TM › Detection Asset', 'เพิ่ม/ลบ/แก้รูปฮีโร่ ไอเท็ม ตัวเลข'),
    'tmc':     ('live', 20, 170, 'TM › Match Controller', 'สั่ง Start / Stop / Scene / Roster'),
    'ipc':     ('ipc',  300, 290, 'Local File IPC', 'detect_command.json / detect_status.json'),
    'mon':     ('hub',  580, 150, '1 · Monitor (Minimal Top-Bar)', 'Window / Video Mockup (.mp4) · 16:9 View-Only'),
    'sed':     ('hub',  580, 285, '2 · Scene Editor (Overlay Studio)', 'ดึงภาพ Monitor · Auto-Freeze · Layers · Marquee'),
    'det':     ('hub',  580, 420, '3 · Detected (Unified)', 'Default (19/125/54) + Added/Custom แยกหมวด'),
    'tmp':     ('win',  580, 550, '4 · TM Link & Assets', 'ตรวจ Link + Teach Modal + เพิ่ม/ลบ Asset สด'),
    'json':    ('page', 580, 665, '5 · JSON · Log · ⚙ Settings', '10-Player snapshot.json · Log · Thresholds'),
    'lay':     ('win',  910, 215, 'Layer Tree (Left Pane)', '👁/🔒 · ลากข้าม Group · พับหมวด · ไม่มีปุ่มล่าง'),
    'cv':      ('win',  910, 310, 'Canvas & Inspector', 'Marquee · 1:1 Circle · Undo/Redo · Drop-down'),
    'det_def': ('page', 910, 405, 'Default Scenes (ครบทุกกล่องเดิม)', 'Ban/Pick (19) · Gameplay (125) · Summary (54)'),
    'det_cus': ('win',  910, 505, 'Added / Custom Scenes Section', 'แสดงแยกต่างหาก + Override + Edit Layers'),
    'tmd':     ('ipc',  910, 600, 'Teach to TM Crop Modal', 'ครอปภาพจริงจาก Canvas + เดา Top-K/Draft + Save'),
    'snp':     ('ipc',  1245, 455, 'Live / Frozen snapshot.json', 'คงค่าเดิมขณะ Freeze และอัปเดตเมื่อ Resume'),
    'rm1':     ('cut',  910, 75, '✕ ตัดออก: แท็บ Ban/Pick, Gameplay, Summary แยก', 'รวมเป็นตาราง Detected เดียว + แยก Default/Custom'),
    'rm2':     ('cut',  1245, 75, '✕ ตัดออก: Built-in Assets Tab & ปุ่มซ้ำซ้อน', 'Asset ย้ายไป TM · เข้า Editor ผ่านแท็บบนทางเดียว'),
}
I = {k: p.node(v[0], v[1], v[2] + OY, W, H, v[3], v[4]) for k, v in B.items()}

p.edge(I['tmc'], I['ipc'], 'start / stop / scene', 'r')
p.edge(I['tma'], I['ipc'], 'load_project / reload_assets', 'b')
p.edge(I['tm'],  I['tma'], '')
p.edge(I['ipc'], I['mon'], 'ควบคุม + โหลดโปรไฟล์', 'b')
p.edge(I['ipc'], I['tmp'], 'detect_status (<= 4s)', 'b')
p.edge(I['mon'], I['sed'], 'จับเฟรมปัจจุบัน → Freeze & Edit', 'g')
p.edge(I['sed'], I['mon'], 'Finish & Resume Detect', 'b', pts=[(560, 317 + OY), (560, 182 + OY)])
p.edge(I['sed'], I['lay'], 'จัดการ Layer')
p.edge(I['sed'], I['cv'],  'ปรับพิกัด & Rule')
p.edge(I['sed'], I['det_cus'], '+ New Scene → แสดงแยก', 'g', pts=[(845, 317 + OY), (845, 537 + OY)])
p.edge(I['det'], I['det_def'], 'หมวด Scene เริ่มต้น')
p.edge(I['det'], I['det_cus'], 'หมวด Scene ที่เพิ่มเอง', 'g')
p.edge(I['det'], I['tmd'], 'กด Teach to TM', 'b')
p.edge(I['tmd'], I['tmp'], 'Confirm → reload_assets', 'g', pts=[(880, 632 + OY), (880, 582 + OY)])
p.edge(I['det'], I['snp'], 'ค่าตรวจจับ + Override', 'b')

lx, ly = 20, 825
for idx, (k, t) in enumerate([
    ('hub',  'แท็บหลักทั้งหมดรวมฝั่งซ้าย Top Bar'),
    ('page', 'หมวด Default Scenes / Settings / Log'),
    ('win',  'Scene Editor / Custom Scenes / TM Tools'),
    ('ipc',  'IPC JSON / Teach Modal / snapshot.json'),
    ('ext',  'Tournament Manager (แอปเจ้าของ Asset)'),
    ('cut',  'ฟังก์ชันที่ลดรูป/ตัดออกใน reDesign'),
]):
    p.node(k, lx + idx * 290, ly, 270, 44, t)

# ==============================================================================
# Page 2: Flows · Monitor Video Mockup & Freeze-on-Edit Workflow
# ==============================================================================
p2 = Page('2 Flows · Monitor & Freeze-on-Edit', 'mon', pw=1960, ph=980)
pages.append(p2)
fn = draw_flows(p2, [
    ('Monitor แสดงภาพ / เล่น Video Mockup และดึงเฟรมเข้า Scene Editor',
     'รองรับทั้ง Window Capture, Built-in Mockup Reel (Ban/Pick → Gameplay → Summary) และการอัปโหลดไฟล์ .mp4 / .webm พร้อมครอปเฟรมจริงเข้า Editor',
     [('start', 'เปิด Monitor (Window / Video)', 'เลือกโหมด Window หรือ Video + อัปโหลด .mp4/.webm'),
      ('page', 'ควบคุมและแสดงกรอบ Overlay', 'Play/Pause · -1s/+1s · Scrubber · 0.5x-4x'),
      ('ipc', 'กดแท็บ Scene Editor ด้านบน', 'ทางเข้า Editor ทางเดียวจาก Top Bar'),
      ('win', 'Capture เฟรมล่าสุดจาก Monitor', 'ดึงภาพนิ่งหรือเฟรม <video> ปัจจุบันผ่าน Canvas'),
      ('end', 'แสดงเฟรม Monitor บน Canvas Editor', 'Use Monitor Frame เปิดอัตโนมัติ (วางกล่องได้ตรงจุด)')]),

    ('หยุด Detect & Freeze ข้อมูลชั่วคราวขณะแก้ Scene → เริ่ม Detect ใหม่ทันที',
     'เมื่อกดเข้า Scene Editor ระหว่างกำลัง Monitor ระบบจะหยุด Detect เองและเก็บค่า Detected + snapshot.json เดิมไว้ไม่ให้หาย จนกว่าจะกด Finish & Resume',
     [('start', 'Monitor กำลังทำงาน (Running)', 'ตรวจจับส่งผลไป Detected และ snapshot.json สด'),
      ('live', 'เข้า Scene Editor → Auto-Freeze', 'หยุด Detect · ขึ้นป้าย ❄ FROZEN · เก็บค่าเดิมไว้ทั้งหมด'),
      ('win', 'แก้ไข Scene เดิมหรือ + New Scene', 'เพิ่ม/ลบกล่องได้อิสระโดยค่า JSON เก่าไม่โดนลบ'),
      ('hub', 'กด Finish & Resume on Monitor', 'บันทึก Layout ใหม่ + ปลด Freeze + ตั้งเป็น Scene ล่าสุด'),
      ('end', 'Detect สดต่อด้วย Scene ใหม่ทันที', 'Monitor, Detected และ snapshot.json อัปเดตผลใหม่')]),
])

# ==============================================================================
# Page 3: Flows · Scene Editor Studio & Interactions
# ==============================================================================
p3 = Page('3 Flows · Scene Editor & Layers', 'ed', pw=1960, ph=980)
pages.append(p3)
fn = draw_flows(p3, [
    ('ออกแบบ 3-Pane Scene Editor + Layer Drag & Drop + Multi-Select + Shortcuts',
     'ซ้าย: Layers (พับ Group, 👁/🔒, ลากย้ายข้าม Group) · กลาง: Marquee ลากคลุมหลายกล่อง + วงกลม 1:1 แท้ · ขวา: Single/Multi Inspector + Undo/Redo',
     [('start', 'เลือกกล่องเดี่ยวหรือลาก Marquee', 'คลิกกล่องไม่หลุดตอนปล่อย · Shift/Ctrl เลือกเพิ่ม'),
      ('page', 'จัดการหมวดใน Layer Tree', 'ลากเมาส์ย้ายกล่องข้าม Group หรือกด +📁 สร้าง Group ใหม่'),
      ('win', 'วาดหรือย่อ/ขยาย (วงกลม 1:1 แท้)', 'Icon เป็นวงกลมสมบูรณ์เสมอ ไม่ยืดเป็นสี่เหลี่ยมมน'),
      ('hub', 'คีย์ลัดครบชุด & Batch Inspector', 'Ctrl+Z/Y (Undo/Redo) · Ctrl+C/V/D · Arrows · Del · ?'),
      ('ipc', 'Property Dropdown ครบทุก Group', 'แสดงทุก Layer Group ใน Scene ผ่าน <select> โดยไม่ถูกกรอง'),
      ('end', 'Save to TM หรือ Finish & Detect', 'บันทึกเข้าโปรไฟล์ TM หรือเริ่มตรวจจับต่อทันที')]),
], fn0=fn)

# ==============================================================================
# Page 4: Flows · TM Link, Teach to TM Modal & Unified Detected
# ==============================================================================
p4 = Page('4 Flows · TM Link, Teach & Detected', 'tm', pw=1960, ph=1020)
pages.append(p4)
fn = draw_flows(p4, [
    ('เช็กการผูก Tournament Manager & ซิงก์ Asset แบบ Live',
     'ตัด Built-in Detection Asset ออกถาวร — ตรวจสถานะ Linked / Mismatch / Unlinked และซิงก์เมื่อ TM เพิ่ม/ลบ/สลับโปรไฟล์ทัวร์นาเมนต์',
     [('start', 'ตรวจสอบสถานะ TM Link', 'แสดง Badge สีที่ Top Bar และหน้า TM Link & Assets'),
      ('dec', 'เชื่อมต่อกับ TM ตรงโปรไฟล์?', 'Linked / Mismatch / Unlinked', ('Linked ✓', 'Mismatch / Unlinked', 'err', 'แจ้งแบนเนอร์ชัดเจน + ปุ่มตรวจสอบ', 'ขึ้นเตือนบน Monitor และระบุ [TM unlinked] ใน Detected', 0)),
      ('ipc', 'TM เพิ่ม / ลบ Asset → reload_assets', 'จำลองเพิ่ม ลบ หรือ Restore Asset ในคลัง TM'),
      ('end', 'อัปเดตผล Detect ทุกหน้าทันที', 'Monitor, Detected (19/125/54) และ JSON สะท้อนผลทันที')]),

    ('Teach to TM แบบ Operator ยืนยันชื่อจากภาพ Crop จริง',
     'เมื่อพบกล่อง ? (เช่น Helen 0.49 margin ไม่ผ่านเกณฑ์) Operator เปิด Crop Modal เพื่อตรวจสอบภาพครอปจริงเทียบกับชื่อก่อนบันทึกลง TM',
     [('start', 'กด Teach to TM ใน Detected หรือ Editor', 'เปิด Teach Region Crop Modal พร้อมภาพครอปจริงจาก Canvas'),
      ('hub', 'ดูค่าแนะนำจาก 3 แหล่งอัตโนมัติ', '1) Top-K Details · 2) รายชื่อ Draft Ban/Pick · 3) Override'),
      ('page', 'เลือก/ค้นหาชื่อ + ตั้ง Reference Label', 'ตรวจสอบภาพครอปซ้ายเทียบไอคอนขวาให้ตรงตัวจริง'),
      ('ipc', 'Confirm & Save to TM › Asset', 'ส่งเพิ่มเข้าคลัง TM พร้อมทริกเกอร์ reload_assets'),
      ('end', 'กล่องเปลี่ยนจาก ? เป็น Matched', 'เช่น blue1_hero 0.49 → Helen 0.96 ทันที')]),

    ('ตรวจสอบผลครบทุก Default Scene (19 / 125 / 54) และ Custom Scenes ใน Detected',
     'แทน 4 แท็บเดิมด้วยตาราง Detected เดียว แสดงทั้ง Ban/Pick (19), Gameplay (125 รวม 60 ไอเท็ม/Spells), Summary (54) แยกจาก Custom Scenes พร้อม 10-Player JSON',
     [('start', 'เปิดแท็บ Detected', 'แบ่งกลุ่ม Default Scenes vs Added / Custom Scenes'),
      ('page', 'กรอง Scope / สถานะ / ค้นหา', 'ดู Thumbnail ฮีโร่/ไอเท็ม คะแนน และ Offset ครบทุกช่อง'),
      ('win', 'Override สด หรือกด Edit Layers', 'แก้ไขค่าออก JSON ชั่วคราว หรือไปแก้พิกัดใน Editor'),
      ('end', 'Export Atomic snapshot.json (10 ผู้เล่น)', 'ส่งออก hero, kda, gold, 6 items, rating, bans, summary')]),
], fn0=fn)

OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text('<mxfile host="app.diagrams.net" agent="Antigravity" version="24.0.0">' + ''.join(pg.xml() for pg in pages) + '</mxfile>', encoding='utf-8')
print('Wrote', OUT, OUT.stat().st_size, 'bytes,', len(pages), 'pages,', fn, 'flows')
