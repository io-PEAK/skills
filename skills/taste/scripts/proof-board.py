"""Offline visual evidence comparison; not a template or quality score.

Usage: python3 proof-board.py manifest.json output.html
Manifest: {"title":"...", "slots":["front","side"],"candidates":[
{"name":"reference","views":{"front":"ref-front.png","side":"ref-side.png"}},
{"name":"candidate","views":{"front":"our-front.png","side":"our-side.png"}}]}
Slots are arbitrary matched views, actual component states, or motion frames.
Capture with equivalent camera/viewport/scale first. The board preserves
aspect ratios, and missing captures fail. Never invent images or visual scores.
"""
import argparse,base64,hashlib,html,json,mimetypes
from pathlib import Path

def require(condition,message):
    if not condition:raise ValueError(message)

def build(manifest,out):
    root=manifest.parent.resolve()
    data=json.loads(manifest.read_text())
    slots=data.get("slots");candidates=data.get("candidates")
    require(isinstance(slots,list) and 1<=len(slots)<=20 and all(isinstance(s,str) and s.strip() for s in slots) and len(set(slots))==len(slots),"Use 1–20 unique, deliberately matched view/state names.")
    require(isinstance(candidates,list) and 2<=len(candidates)<=6,"Provide at least two reference/candidate sets, up to six.")
    require(not out.exists(),"Output exists; use a fresh path.")
    esc=lambda x:html.escape(str(x),quote=True)
    cells=[]
    names=[c["name"] for c in candidates];require(all(isinstance(n,str) and n.strip() for n in names) and len(set(names))==len(names),"Use unique candidate names.")
    for slot in slots:
        figures=[]
        seen=set()
        for c in candidates:
            require(isinstance(c.get("views"),dict) and slot in c["views"],f"Missing real capture: {c['name']} / {slot}")
            p=(root/c["views"][slot]).resolve()
            require(p.is_relative_to(root) and p.is_file() and p.suffix.lower() in (".png",".jpg",".jpeg",".webp",".avif"),"Keep original image captures within manifest directory.")
            require(p.stat().st_size<=15*1024*1024,"Capture exceeds 15 MB.")
            raw=p.read_bytes();d=hashlib.sha256(raw).digest()
            if d in seen:print("Review warning: identical captured bytes in matched slot",slot)
            seen.add(d)
            mime=mimetypes.guess_type(p.name)[0]
            uri="data:"+mime+";base64,"+base64.b64encode(raw).decode()
            figures.append(f'<figure><img src="{uri}" alt="{esc(c["name"])}: {esc(slot)}"><figcaption>{esc(c["name"])}</figcaption></figure>')
        cells.append(f'<section><h2>{esc(slot)}</h2><div class="row">{"".join(figures)}</div></section>')
    title=esc(data.get("title","Rendered visual proof"))
    page=f'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{title}</title><style>body{{margin:0;background:#ededed;color:#222;font:14px system-ui;padding:16px}}h1{{font-size:20px}}h2{{font-size:16px}}.row{{display:grid;grid-template-columns:repeat({len(names)},minmax(0,1fr));gap:8px}}figure{{margin:0}}img{{display:block;width:100%;height:clamp(160px,35vw,480px);object-fit:contain;background:#dadada}}figcaption{{padding:6px 0 16px}}@media(max-width:600px){{.row{{grid-template-columns:1fr}}}}</style><h1>{title}</h1><p>Inspect matched captures and full-size details. Evidence board, not a quality score.</p>{"".join(cells)}</html>'
    out.write_text(page)
    print(f"Built {len(slots)} matched slots × {len(candidates)} actual image sets")

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("manifest",type=Path);parser.add_argument("output",type=Path)
    args=parser.parse_args();build(args.manifest,args.output)
