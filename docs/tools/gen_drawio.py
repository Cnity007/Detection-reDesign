import sys
from pathlib import Path
from xml.sax.saxutils import quoteattr, escape

OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent / 'detection-redesign.drawio'

# Exact visual style from engin--main/docs/tools/gen_drawio.py (nrel-engine.drawio)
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
    def __init__(self, name, pid, pw=1820, ph=980):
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
    NW, NH, DH, GAP = 185, 66, 98, 48
    oy = start_y
    fn = fn0
    for name, note, nodes in flows:
        fn += 1
        p.node('title', 20, oy, 1700, 34, '', raw=escape(f'Flow {fn}: {name}'))
        p.node('note', 20, oy + 32, 1750, 36, '', raw=escape(note))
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
        oy = bottom + 62
    p.ph = max(p.ph, int(oy + 40))
    return fn


pages = []

# ==============================================================================
# Page 1: UI Screen Map (engin--main Sidebar + 3-Pane Scene Editor + TM Sync)
# ==============================================================================
p = Page('1 UI map · Detection reDesign', 'ui', pw=1800, ph=920)
pages.append(p)
p.node('title', 20, 12, 1300, 40, '', raw='NREL Detect (reDesign) · Top-Nav UI map + Overlay Studio 3-Pane Editor')

W, H = 225, 62
OY = 65
B = {
    'tm':      ('ext',  20, 290, 'Tournament Manager', 'nrel-tournament.exe · เจ้าของ Assets'),
    'tma':     ('page', 20, 410, 'TM › Detection Asset', 'เพิ่ม/ลบ/แก้รูปฮีโร่ ไอเท็ม ตัวเลข'),
    'tmc':     ('live', 20, 170, 'TM › Match Controller', 'สั่ง Start / Stop / Scene / Roster'),
    'ipc':     ('ipc',  300, 290, 'Local File IPC', 'detect_command.json / detect_status.json'),
    'mon':     ('hub',  580, 160, '1 · Monitor (Minimal Top-Bar)', 'ปุ่ม Start/Stop · Window/Video · Scene Auto'),
    'sed':     ('hub',  580, 290, '2 · Scene Editor (Overlay Studio Style)', 'Layers ซ้าย · Canvas กลาง · Inspector ขวา'),
    'det':     ('hub',  580, 420, '3 · Detected (Unified)', 'แทน Ban/Pick, Gameplay, Summary, Debug'),
    'tmp':     ('win',  580, 550, '4 · TM Link & Assets', 'เช็กการผูก + เพิ่ม/ลบ Asset จาก TM'),
    'json':    ('page', 580, 660, '5 · JSON · Log · ⚙ Settings', 'snapshot.json · Event Log · Thresholds'),
    'lay':     ('win',  910, 220, 'Layer Tree (Left Pane)', '👁/🔒 · ลากย้ายข้าม Group · Multi-Select'),
    'cv':      ('win',  910, 310, 'Canvas & Inspector', 'Marquee ลากคลุม · คีย์ลัด (V/O/N/T/Del) · Batch'),
    'det_def': ('page', 910, 400, 'Default Scenes Section', 'Ban/Pick · Gameplay · Summary (Region Debug)'),
    'det_cus': ('win',  910, 500, 'Added / Custom Scenes Section', 'แยกแสดง Scene ที่สร้างเพิ่มต่างหาก + Override'),
    'snp':     ('ipc',  1240, 450, 'Live/snapshot.json', 'ส่งให้ Overlay Studio & Match Controller'),
    'rm1':     ('cut',  910, 75, '✕ ตัดออก: Ban/Pick, Gameplay, Summary', 'รวมเข้าใน Detected Tab ทั้งหมดแล้ว'),
    'rm2':     ('cut',  1240, 75, '✕ ตัดออก: Built-in Assets Tab', 'ย้ายไปผูกกับ Tournament Manager › Detection Asset'),
}
I = {k: p.node(v[0], v[1], v[2] + OY, W, H, v[3], v[4]) for k, v in B.items()}

p.edge(I['tmc'], I['ipc'], 'start / stop / scene', 'r')
p.edge(I['tma'], I['ipc'], 'load_project / reload_assets', 'b')
p.edge(I['tm'],  I['tma'], '')
p.edge(I['ipc'], I['mon'], 'ควบคุม + โหลดโปรไฟล์', 'b')
p.edge(I['ipc'], I['tmp'], 'detect_status (<= 4s)', 'b')
p.edge(I['sed'], I['lay'], 'จัดการ Layer')
p.edge(I['sed'], I['cv'],  'ปรับพิกัด & Rule')
p.edge(I['sed'], I['det_cus'], '+ New Scene → แสดงแยกที่นี่', 'g', pts=[(845, 321 + OY), (845, 531 + OY)])
p.edge(I['det'], I['det_def'], 'หมวด Scene เริ่มต้น')
p.edge(I['det'], I['det_cus'], 'หมวด Scene ที่เพิ่มเอง', 'g')
p.edge(I['det'], I['snp'], 'อัปเดตผลอ่าน + Override', 'b')
p.edge(I['tmp'], I['sed'], 'Teach to TM / Sync', 'g', pts=[(692, 550 + OY), (540, 550 + OY), (540, 321 + OY)])

# Legend
lx, ly = 20, 810
for idx, (k, t) in enumerate([
    ('hub',  'หน้าหลักใน Top Bar (NREL Detect)'),
    ('page', 'หมวด Default / Settings / Log'),
    ('win',  'Scene Editor Studio / Custom Scenes'),
    ('ipc',  'ไฟล์สื่อสาร IPC JSON'),
    ('ext',  'Tournament Manager (แอปหลัก)'),
    ('cut',  'ฟังก์ชันเดิมที่ตัดออกใน reDesign'),
]):
    p.node(k, lx + idx * 270, ly, 250, 44, t)

# ==============================================================================
# Page 2: Flows · Scene Editor (3-Pane Studio + Layer Tree)
# ==============================================================================
p2 = Page('2 Flows · Scene Editor & Layers', 'ed', pw=1960, ph=980)
pages.append(p2)
fn = draw_flows(p2, [
    ('จัดระเบียบและปรับแก้จุด Detection ผ่าน Layer Tree + Interactive Canvas',
     'ออกแบบตาม Overlay Studio (engin--main): ซ้ายคือ Layer Tree (ซ่อน/ล็อก/ค้นหา/จัดกลุ่ม) · กลางคือ Canvas ลาก-ย่อขยายได้จริง · ขวาคือ Properties Inspector',
     [('start', 'เปิดหน้า Scene Editor', 'เลือก Default หรือ Custom Scene'),
      ('page', 'ค้นหา/กรองใน Layer Tree', 'กรอง All / Icon / Number / Text + System Boxes'),
      ('win', 'ซ่อน 👁 หรือ ล็อก 🔒 Layer', 'ปิดกรอบอื่นที่บังอยู่เพื่อแก้เฉพาะจุดได้ง่าย'),
      ('hub', 'ลาก-ย่อขยายบน Canvas หรือ วาดใหม่', 'เครื่องมือ Select (V) · Icon (O) · Number (N) · Text (T)'),
      ('page', 'ปรับค่าใน Inspector ขวา', 'Output · Asset Group · Array Copies · Teach to TM'),
      ('end', 'Save to TM Profile', 'บันทึก Layout & Regions กลับโปรไฟล์ของ TM')]),

    ('สร้าง Scene ใหม่หรือ Duplicate เพื่อแสดงแยกในแท็บ Detected',
     'สร้าง Custom Scene ใหม่ได้จาก + New Scene หรือ Duplicate จากฉากเดิม และอัปโหลดภาพหน้าจอตัวอย่างของตัวเองมาวางทาบได้',
     [('start', 'กด + New Scene / Duplicate', 'ในแถบบนของ Scene Editor'),
      ('page', 'ตั้งชื่อ Scene · Phase · Trigger', 'Image / Text / Regions / Manual'),
      ('page', 'Upload Frame (ถ้ามีภาพใหม่)', 'ทาบกรอบบนภาพหน้าจอเกมจริง'),
      ('win', 'เพิ่ม Layer & ตั้ง Output bind', 'เช่น custom.gold_diff หรือ custom.dragon_timer'),
      ('ipc', 'Save to TM Profile', 'ส่งคำสั่งซิงก์โปรไฟล์เข้า TM'),
      ('end', 'แสดงแยกใน Added / Custom Scenes', 'ดูผลอ่านได้ทันทีในแท็บ Detected')]),
])

# ==============================================================================
# Page 3: Flows · TM Link & Live Asset Sync
# ==============================================================================
p3 = Page('3 Flows · TM Link & Asset Sync', 'tm', pw=1920, ph=920)
pages.append(p3)
fn = draw_flows(p3, [
    ('เช็กการผูกข้อมูลกับ Tournament Manager (ตัด Detection Asset ในตัวออก)',
     'Detection ไม่เก็บ Asset ที่ติดมากับโปรแกรมแล้ว แต่ตรวจสอบสถานะการผูกกับ TM ตลอดเวลาผ่าน Header Pill และหน้า TM Link & Assets',
     [('start', 'เปิด Detection Studio', 'ไม่มี asset ที่มากับตัวแอป'),
      ('ipc', 'เช็ก detect_status & TM profile', 'ตรวจการเชื่อม IPC + ชื่อโปรไฟล์'),
      ('dec', 'ผูกกับ TM แล้ว?', 'Linked / Mismatch / Unlinked', ('ผูกแล้ว ✓', 'ยังไม่ผูก / ไม่ตรง', 'err', 'แจ้งเตือนชัดเจน + ปุ่มแก้', 'แสดงแบนเนอร์ที่ Monitor และ [TM unlinked] ใน Detected', 1)),
      ('hub', 'ซิงก์ Asset Groups จาก TM', 'pick · ban · item · digits · result'),
      ('end', 'สถานะสีเขียว “TM Linked”', 'พร้อมตรวจจับและแสดงจำนวน refs ที่ซิงก์')]),

    ('เพิ่ม / ลบ Asset จากฝั่ง Tournament Manager → Detection อัปเดตตามทันที',
     'ในหน้า TM Link & Assets สามารถจำลองเพิ่มรูป (หรือ Teach จาก Region ที่ขึ้น ?), ลบรูป หรือสร้างทัวร์นาเมนต์ใหม่ เพื่อดูผลใน Monitor & Detected แบบเรียลไทม์',
     [('start', 'TM › Detection Asset (หรือ Teach)', 'เพิ่มรูปใหม่ / ลบรูป / สลับทัวร์ฯ'),
      ('ipc', 'ส่ง command: reload_assets', 'อัปเดตคลัง Asset ที่ซิงก์ใน Detection'),
      ('hub', 'ประเมิน Region ใหม่ทันที', 'รูปที่เพิ่มจับเจอทันที / รูปที่ลบเปลี่ยนเป็น ?'),
      ('end', 'อัปเดต Monitor, Detected, JSON & Log', 'บันทึกเหตุการณ์ TM Sync ลง Log อัตโนมัติ')]),
], fn0=fn)

# ==============================================================================
# Page 4: Flows · Unified Detected Tab & Core Pipeline
# ==============================================================================
p4 = Page('4 Flows · Detected Tab & Core Engine', 'det', pw=1920, ph=920)
pages.append(p4)
fn = draw_flows(p4, [
    ('ตรวจสอบข้อมูลที่ตรวจจับได้ทั้งหมดในแท็บ Detected + Override สด',
     'แทน 4 แท็บเดิม (Ban/Pick, Gameplay, Summary, Region Debug) ด้วยตาราง Region Debug เดียวที่แยก Default Scenes vs Added/Custom Scenes พร้อม Override & Teach to TM',
     [('start', 'เปิดแท็บ Detected', 'เห็น Trigger ของทุก Scene'),
      ('page', 'กรอง Scope / สถานะ / ค้นหา', 'All / Default / Added · Matched / ? / Empty'),
      ('dec', 'แยกหมวดแสดงผล', 'Default vs Custom', ('Default Scenes (3)', 'Added / Custom Scenes', 'win', 'หมวด ADDED / CUSTOM SCENES', 'แยกการ์ดและป้ายกำกับชัดเจนไม่ปะปน', None)),
      ('hub', 'ตรวจสอบคะแนน & รายละเอียด', 'ดูรูป Thumbnail · Top-3 · Offset · Cache'),
      ('end', 'Override / Teach to TM / Edit Layer', 'แก้ค่าเฉพาะจุดหรือกระโดดไปแก้ใน Scene Editor ได้ทันที')]),
], fn0=fn)

OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text('<mxfile host="app.diagrams.net" agent="Antigravity" version="24.0.0">' + ''.join(pg.xml() for pg in pages) + '</mxfile>', encoding='utf-8')
print('Wrote', OUT, OUT.stat().st_size, 'bytes,', len(pages), 'pages,', fn, 'flows')
