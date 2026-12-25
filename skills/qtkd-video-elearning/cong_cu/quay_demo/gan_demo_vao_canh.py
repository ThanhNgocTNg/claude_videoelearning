"""apply_swap.py <lesson_video_dir> <src> <srcH> <start_epoch> <spec.json>
Mỗi cảnh: giữ phần lý thuyết cũ (đổi tên SNN_lt) rồi Swap sang RecDemo tại cụm từ 'cue'.
spec: {"S04": {"cue": "...", "title": "...", "steps": [[phrase, epoch_ms, cur|null, act, cam|null, say|null], ...]}}"""
import json, re, sys
d, src, srcH, start, spec = sys.argv[1], sys.argv[2], int(sys.argv[3]), float(sys.argv[4]), json.load(open(sys.argv[5], encoding='utf-8'))
md = open(d + '/KICH_BAN_THU_AM.md', encoding='utf-8').read()
norm = lambda s: re.sub(r'\s+', ' ', s).lower()
p = d + '/scenes.tsx'; s = open(p, encoding='utf-8').read()
bak = d + '/_scenes_truoc_demo_lt.tsx'
import os
if not os.path.exists(bak): open(bak, 'w', encoding='utf-8').write(s)
if 'RecDemo' not in re.search(r"import \{([^}]*)\} from '../lib/biz';", s).group(1):
    s = re.sub(r"import \{([^}]*)\} from '../lib/biz';", lambda m: "import {" + m.group(1).rstrip() + ", RecDemo} from '../lib/biz';", s, count=1)
m = re.search(r"import type \{([^}]*)\} from '../lib/biz';", s)
if m and 'RecStep' not in m.group(1):
    s = s.replace(m.group(0), "import type {" + m.group(1) + ", RecStep} from '../lib/biz';")
elif not m:
    s = s.replace("import {", "import type {RecStep} from '../lib/biz';\nimport {", 1) if False else re.sub(r"(import \{[^}]*\} from '../lib/biz';)", r"\1\nimport type {RecStep} from '../lib/biz';", s, count=1)
ui = re.search(r"import \{([^}]*)\} from '../lib/ui';", s)
if ui and 'Swap' not in ui.group(1):
    s = s.replace(ui.group(0), "import {" + ui.group(1).rstrip() + ", Swap} from '../lib/ui';")
if 'const REC2 = ' not in s:
    i = s.index('\nexport const S01')
    s = s[:i] + f"\n/* Demo cho phần lý thuyết: quay màn hình thật (voice/real/{src}, khung 1568 x {srcH}). */\nconst REC2 = {{src: '{src}', srcW: 1568, srcH: {srcH}, tool: 'Google Sheets · quay màn hình thật · dữ liệu giả định', winW: 1010, winH: 514}};\nconst R2 = (steps: RecStep[], title: string) => <RecDemo {{...REC2}} steps={{steps}} title={{title}} />;\n" + s[i:]
ct = lambda ms: round(ms / 1000 - start + 0.4, 2)
tlj = json.load(open(d + '/voice/timeline.json', encoding='utf-8'))
def T(scene, phrase):
    tl = tlj['canh' + scene[1:]]
    p = phrase.lower()
    for x in tl['sentences']:
        if p in x['text'].lower():
            idx = x['text'].lower().index(p)
            frac = len(x['text'][:idx].split()) / max(1, len(x['text'].split()))
            return x['start'] + frac * (x['end'] - x['start']) - 0.15
    raise SystemExit(f'khong thay {phrase}')
miss = []
for name, sp in spec.items():
    for ph in [sp['cue']] + [x[0] for x in sp['steps'] if x[0]]:
        if norm(ph) not in norm(md): miss.append((name, ph))
    st = sp['steps']
    # slot-aware: dời 'at' muộn hơn nếu thao tác dài hơn khoảng lời đọc, để luôn thấy kết quả
    times = [T(name, x[0]) for x in st] + [tlj['canh' + name[1:]]['duration']]
    adj = []
    for i, x in enumerate(st):
        ph, ms, me = x[0], x[1], x[2]
        a = ct(ms)
        slot = times[i + 1] - times[i]
        if me:
            e = ct(me)
            if e - (a - 0.8) > slot:
                a = round(e - slot + 0.8, 2)
        adj.append([ph, a] + x[3:])
    st = adj
    first = st[0]
    lines = [f"    {{t: 0, at: {round(first[1] - 1.2, 2)}, act: 'none'" + (f", cam: {json.dumps(first[4])}" if first[4] else '') + "}"]
    for ph, a, cur, act, cam, say in st:
        parts = [f"t: at({json.dumps(ph, ensure_ascii=False)})", f"at: {a}"]
        if cur: parts.append(f"cur: {json.dumps(cur)}")
        parts.append(f"act: '{act}'")
        if cam: parts.append(f"cam: {json.dumps(cam)}")
        if say: parts.append(f"say: {json.dumps(say, ensure_ascii=False)}")
        lines.append("    {" + ", ".join(parts) + "}")
    steps = ",\n".join(lines)
    a = s.index(f"export const {name}: React.FC")
    b = s.index("\n};", a) + 3
    body = s[a:b].replace(f"export const {name}: React.FC", f"const {name}_lt: React.FC", 1)
    new = (f"export const {name}: React.FC = () => {{\n  const {{at}} = useScene();\n  return <Swap at={{at({json.dumps(sp['cue'], ensure_ascii=False)})}} a={{<{name}_lt />}} b={{R2([\n{steps},\n  ], {json.dumps(sp['title'], ensure_ascii=False)})}} />;\n}};\n\n/* Phần lý thuyết (hình gốc) của cảnh {name} */\n{body}")
    s = s[:a] + new + s[b:]
if miss:
    print('THIEU CUM TU:', miss); sys.exit(1)
open(p, 'w', encoding='utf-8').write(s); print('ok', list(spec))
