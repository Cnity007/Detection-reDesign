# Detection Studio (NREL Detect · reDesign) — System & Flow Summary

เอกสารสรุประบบ, โครงสร้างหน้าจอ (UI Map), การลดทอน/ปรับปรุงฟังก์ชัน และ Flow การทำงานทั้งหมดของ **NREL Detect (Detection reDesign)** เพื่อให้สอดคล้องกับสถาปัตยกรรมที่เชื่อมกับ **Tournament Manager** และ **Overlay Studio**

---

## 1. สรุปการเปลี่ยนแปลงเทียบกับโปรแกรมเดิม (`rovdetect`)

| ด้าน | โปรแกรมเดิม (`rovdetect`) | ดีไซน์ใหม่ (`Detection reDesign`) |
| :--- | :--- | :--- |
| **แถบนำทางหลัก (Navigation)** | แถบแนวนอนด้านบน (`Monitor`, `Ban/Pick`, `Gameplay`, `Summary`, `Assets`, `JSON Output`, `Log`, `Region Debug`) | **แถบแนวนอนด้านบนแบบรวมปุ่มเมนูไว้ฝั่งซ้ายทั้งหมด**: `Monitor`, `Scene Editor`, `Detected`, `TM Link & Assets`, `JSON Output`, `Log`, `⚙ Settings` · ด้านขวาแสดงสถานะ Active/Frozen Scene และ TM Link |
| **หน้า Monitor** | Toolbar หนาแน่น + แถบ Playback ค้างตลอด + คลิกกรอบกลางจอ/ปุ่มขวาข้ามไป Editor ได้หลายทาง | **Minimal Monitor**: เหลือเฉพาะปุ่มจำเป็น (`Start/Stop`, `Window/Video`, `Scene`, `Feed`, `Overlay`, `Publish`), เข้า `Scene Editor` ผ่านแท็บด้านบนทางเดียว และแสดงแถบควบคุมวิดีโอเฉพาะโหมด **`Video`** |
| **Video Mockup & Frame Capture** | แสดงได้เฉพาะภาพนิ่งหรือต้องเลือกไฟล์แยก | รองรับทั้ง **Mockup Gameplay Reel** ในตัว (สลับ `Ban/Pick` → `Gameplay` → `Summary` ตาม Timeline) และอัปโหลดไฟล์วิดีโอ `.mp4` / `.webm` จริง พร้อมจับภาพเฟรม `<video>` ปัจจุบันเข้า Canvas ของ `Scene Editor` ทันที |
| **แก้ Scene ระหว่าง Monitor (Auto-Freeze)** | แก้ไขขณะ Monitor อาจทำให้ค่า `snapshot.json` หลุดหรือว่าง | **Auto-Freeze & Preserve**: เมื่อเข้า `Scene Editor` ระหว่างกำลัง Monitor ระบบหยุด Detect เอง + Freeze หน้าจอและ `snapshot.json`/`Detected` เดิมไว้ครบ ไม่ลบค่าเก่า และกด **Finish & Resume** เพื่อเริ่ม Detect ต่อด้วย Scene ใหม่ทันที |
| **หน้า Scene Editor** | จัดการลำดับ Layer ยาก, กรอบวงกลมยืดเป็นสี่เหลี่ยมมน, คลิ๊กแล้วหลุด, `<datalist>` กรองกลุ่มอื่นทิ้ง | **3-Pane Overlay Studio Style**: `LAYERS` ซ้าย (พับ Group, `👁/🔒`, ลากเมาส์ย้ายข้าม Group, ไม่มีปุ่มล่างเกะกะ) · `Canvas` กลาง (Marquee ลากคลุมหลายกล่อง, ล็อกวงกลม **1:1 แท้**) · `Inspector` ขวา (Single/Multi-Select, Dropdown ครบทุก Group) · คีย์ลัดครบชุด (`Undo Ctrl+Z`, `Redo Ctrl+Y`, `Copy/Paste`, `V/O/N/T`, `Arrows`, `?`) |
| **Asset Ownership & TM Link** | มีแท็บ `Assets` ติดมากับโปรแกรม (เสี่ยงไม่ตรงกับ TM) | **ตัดแท็บ `Assets` ในตัวออก** ย้ายไปผูกกับ **Tournament Manager › Detection Asset** ผ่าน IPC (`load_project` / `reload_assets`) พร้อมตรวจสอบสถานะ `Linked` / `Mismatch` / `Unlinked` |
| **Teach to TM** | เซฟเข้าโฟลเดอร์ local `_refs` โดยตรง | **Teach Crop Modal**: ครอปภาพจริงจากเฟรม Canvas (`object-fit: cover` 16:9) + ดึงคำแนะนำจาก Top-K Details / Draft Roster / Override ให้ Operator ยืนยันชื่อก่อนบันทึกลง TM |
| **ตรวจสอบข้อมูลที่ตรวจจับได้** | แยก 4 แท็บ (`Ban/Pick`, `Gameplay`, `Summary`, `Region Debug`) | **รวมเหลือแท็บ `Detected` เดียว** รูปแบบ Region Debug พร้อมตัวกรอง และแยกหมวด **Default Scenes** ออกจาก **Added / Custom Scenes** ชัดเจน |

---

## 2. รายการ Default Scenes & กล่อง Detection ทั้งหมด

| Default Scene | จำนวนกล่อง | รายละเอียดกล่องที่ตรวจจับ |
| :--- | :---: | :--- |
| **`Ban / Pick`** | **19** + `Label Box` | `Draft Header` (`draft_timer`) · `Bans` (`ban_blue1..4`, `ban_red1..4`) · `Blue Team` (`blue1..5`) · `Red Team` (`red1..5`) · `Label Box` (`draft.action`) |
| **`Gameplay (Battle Stats)`** | **125** + `Trigger Box` | `Match HUD` (`clock`, `blue_kills`, `red_kills`, `blue_towers`, `red_towers`) · ครบทั้ง 10 ผู้เล่น (`blue1..5`, `red1..5`): `hero`, `respawn` (หมึกแดง), `kda`, `gold`, `enchant`, `spell` และไอเท็มครบ 6 ช่องต่อคน (`item1..6` = 60 ช่อง) |
| **`Summary`** | **54** + `Trigger Box` | `Match Header` (`blue_score`, `red_score`) · ครบทั้ง 10 ผู้เล่น (`blue1..5`, `red1..5`): `hero` (OCR), `rating`, `damage`, `damage_taken`, `teamfight` · `MVP Badges` (`blue3_result`, `red3_result`) |

---

## 3. สรุป Flow การทำงานหลัก 6 ระบบ (ดูภาพประกอบใน `docs/detection-redesign.drawio`)

1. **Monitor & Video Capture → Scene Editor** (`Page 2`):
   - `Monitor` แสดงภาพจาก `Window Capture`, **Built-in Mockup Reel**, หรือไฟล์ `.mp4/.webm` ที่อัปโหลด (`Play/Pause`, `-1s/+1s`, `Scrubber`, `0.5x–4x`).
   - เมื่อสลับเข้าแท็บ `Scene Editor` ระบบดึงภาพ/เฟรม `<video>` ปัจจุบัน (`Use Monitor Frame`) มาวางบน Canvas กลางโดยอัตโนมัติ (รวมถึงเวลาสร้าง `+ New Scene` จะใช้เฟรมที่จับอยู่เป็นพื้นหลังทันที)
2. **Auto-Freeze ขณะแก้ไข & เริ่ม Detect ต่อด้วย Scene ใหม่** (`Page 2`):
   - เข้า `Scene Editor` ขณะ `Monitor` กำลังรัน → `freezeMonitoringForEdit()` หยุดตรวจจับ + คงค่าเดิมทั้งหมดไว้ใน `Detected` และ `snapshot.json` (`❄ FROZEN (Edit)`)
   - แก้ไข/ลบ/เพิ่มกล่องหรือสร้าง Custom Scene เสร็จ → กด **`▶ Finish & Resume on Monitor`** (หรือ **`▶ Finish & Detect`**) → ระบบตั้ง Scene ที่แก้เป็น Scene ล่าสุด, ปลด Freeze, เริ่ม Detect รอบใหม่ และอัปเดตผลลง `snapshot.json`
3. **Scene Editor 3-Pane + Layer Management + Keyboard Shortcuts** (`Page 3`):
   - **ซ้าย (`LAYERS`)**: ค้นหา/กรอง `All/Icon/Number/Text`, พับ/ขยายหมวด, เปิด/ปิดตา (`👁`) และล็อก (`🔒`), กด `+📁` สร้าง Group ใหม่ และลากเมาส์ย้ายกล่องข้าม Group/สลับลำดับได้ทันที
   - **กลาง (`Canvas`)**: คลิกกล่องไม่หลุดตอนปล่อยเมาส์, ลากคลุมพื้นที่ว่าง (Marquee Multi-Select), กล่อง `Circle` ล็อกอัตราส่วน **1:1 แท้ตาม 16:9** เสมอ
   - **ขวา (`Inspector`)**: แสดงผลอ่านสด, ปรับค่าเดียวหรือ Batch (Align / ย้าย Layer Group / Duplicate All / Delete All), `Make Array Copies`, `Layer Group <select>` ครบทุก Group
   - **คีย์ลัด (`?`)**: `Ctrl+Z` (Undo), `Ctrl+Y` / `Ctrl+Shift+Z` (Redo), `Ctrl+C`/`Ctrl+V`, `Ctrl+D`, `Ctrl+A`, `Ctrl+S`, `V/O/N/T`, `H`, `L`, `[` / `]`, `F`, `+`/`-`/`0`, `Arrows` / `Shift+Arrows`, `Delete`, `Esc`
4. **TM Link Verification & Live Asset Sync** (`Page 4`):
   - ตรวจ `Linked` / `Mismatch` / `Unlinked`, เพิ่ม/ลบ/สลับโปรไฟล์ฝั่ง TM แล้วส่ง `reload_assets` เพื่ออัปเดตผล Detect ในทุกหน้าทันที
5. **Operator-Confirmed `Teach to TM`** (`Page 4`):
   - กด `Teach to TM` ใน `Detected` หรือ `Scene Editor` → เปิด Modal แสดงภาพครอปจริงจาก Canvas ปัจจุบันเทียบกับไอคอนเป้าหมาย + ตัวเลือกแนะนำ 3 แหล่ง (Top-K Details, Ban/Pick Roster, Override) → กดยืนยันเพื่อบันทึกเข้าคลัง TM
6. **Unified `Detected` & 10-Player `snapshot.json`** (`Page 4`):
   - แยกแสดง **Default Scenes** และ **Added / Custom Scenes**, รองรับ Inline `Override`, และส่งออก JSON ครบ 10 ผู้เล่น × 6 ช่องไอเท็ม, Bans, Summary และ `custom.*`

---

## 4. ไฟล์ผัง Diagram

ดูผังแบบโต้ตอบครบ 4 หน้าได้ใน [docs/detection-redesign.drawio](file:///e:/NREL/NREL%20by%20Ton/Detection%20reDesign/docs/detection-redesign.drawio) (เปิดด้วย VS Code Draw.io Extension หรือ app.diagrams.net) หรือสร้างใหม่ด้วย [docs/tools/gen_drawio.py](file:///e:/NREL/NREL%20by%20Ton/Detection%20reDesign/docs/tools/gen_drawio.py)
