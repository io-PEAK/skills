#!/usr/bin/env python3
"""Create an offline composition comparison from agent-authored layouts.

python study-board.py direction.json out-dir
No reference styles, layout templates or externals. Read references/composition-lab.md.
Output is prototype evidence, not production UI or a quality score.
"""
from __future__ import annotations
import argparse
import base64
import html
import json
import mimetypes
from pathlib import Path
import re
from statistics import mean

VIEWS = ("wide", "phone")
COLORS = re.compile(r"^#[0-9a-fA-F]{6}$")
IMG = {".png", ".jpg", ".jpeg", ".webp", ".avif"}
FONTS = {".woff2", ".woff", ".ttf", ".otf"}
ALIGN = {"left", "center", "right"}
FITS = {"cover", "contain"}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def color(value, name):
    require(isinstance(value, str) and bool(COLORS.fullmatch(value)), f"{name}: use #rrggbb")
    return value


def asset(base, rel, extensions):
    require(isinstance(rel, str) and rel, "Asset path is required")
    p = (base / rel).resolve()
    require(p.is_relative_to(base), f"Keep assets inside the manifest folder: {rel}")
    require(p.is_file() and p.suffix.lower() in extensions, f"Missing or unapproved asset format: {rel}")
    require(p.stat().st_size <= 15 * 1024 * 1024, f"Asset exceeds 15 MB: {rel}")
    typ = mimetypes.guess_type(p.name)[0] or "application/octet-stream"
    return "data:" + typ + ";base64," + base64.b64encode(p.read_bytes()).decode("ascii")


def number(value, name, lo, hi):
    require(type(value) in (int, float) and lo <= value <= hi, f"{name}: expected {lo}–{hi}")
    return value


def esc(value):
    return html.escape(str(value), quote=True)


def wrap(title, content, css=""):
    return (
        '<!doctype html><html lang="en"><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        f'<title>{esc(title)}</title><style>'
        '*,*::before,*::after{box-sizing:border-box}body{margin:0}'+css
        +f'</style><body>{content}</body></html>'
    )


def build_frame(direction, role, content, required, fonts, base):
    frame = direction["frames"][role]
    width, height = frame["size"]
    width = number(width, role+" width", 280, 2200)
    height = number(height, role+" height", 320, 2000)
    bg = color(frame.get("paper", "#ffffff"), "paper")
    ink = color(frame.get("ink", "#161616"), "ink")
    items, used, boxes = [], set(), {}
    for item in frame["items"]:
        key = item["key"]
        require(key in content and key not in used, f"{role}: content key {key!r} missing or repeated")
        used.add(key)
        x,y,w,h = item["rect"]
        for v, n, max_v in [(x,"x",width),(y,"y",height),(w,"w",width),(h,"h",height)]:
            number(v, f"{key}.{n}", 0 if n in ("x","y") else 1, max_v)
        require(x+w <= width+0.5 and y+h <= height+0.5, f"{role}: {key} exceeds frame. Compose a deliberate crop within its item.")
        boxes[key] = (x/width,y/height,w/width,h/height)
        src = content[key]
        style = f"position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;"
        if "image" in src:
            require(bool(src.get("alt")), f"{key}: give meaningful image alt text")
            fit = item.get("fit","cover")
            require(fit in FITS, f"{key}: invalid fit")
            pos = item.get("position", [50,50])
            require(isinstance(pos,list) and len(pos)==2, f"{key}: position must contain x and y percentages")
            px,py=(number(v,key+" crop",0,100) for v in pos)
            data = asset(base, src["image"], IMG)
            items.append(f'<img data-key="{esc(key)}" alt="{esc(src["alt"])}" src="{data}" style="{style}object-fit:{fit};object-position:{px}% {py}%;">')
        else:
            require(isinstance(src.get("text"),str) and src["text"].strip(), f"{key}: provide real copy")
            sz=number(item.get("size",16),key+" font-size",10,400)
            weight=number(item.get("weight",400),key+" weight",100,900)
            leading=number(item.get("leading",1.15),key+" leading",0.8,2.2)
            tracking=number(item.get("tracking",0),key+" tracking",-0.12,0.25)
            ali=item.get("align","left")
            require(ali in ALIGN, f"{key}: invalid align")
            font=item.get("font","system")
            require(font in fonts, f"{key}: font {font!r} not defined")
            text_ink=color(item.get("ink",ink),"block ink")
            style+=f"font-family:{fonts[font]};font-size:{sz}px;font-weight:{weight};line-height:{leading};letter-spacing:{tracking}em;text-align:{ali};color:{text_ink};"
            if "surface" in item:
                style+=f"background:{color(item['surface'],'surface')};"
                padding=number(item.get("padding",0), key+" padding",0,100)
                style+=f"padding:{padding}px;"
                radius=number(item.get("radius",0), key+" radius",0,200)
                style+=f"border-radius:{radius}px;"
            if item.get("vertical",False):
                style+="writing-mode:vertical-rl;transform:rotate(180deg);"
            items.append(f'<div data-key="{esc(key)}" style="{esc(style)};white-space:pre-line">{esc(src["text"])}</div>')
    require(set(required).issubset(used), f"{role}: missing shared content: {set(required)-used}")
    css=f"body{{background:{bg};color:{ink}}}main{{position:relative;width:{width}px;height:{height}px;overflow:hidden;background:{bg}}}"
    markup="<main>"+"".join(items)+"</main>"
    return markup, css, (int(width),int(height)), boxes


def run(spec_path, out):
    base=spec_path.parent.resolve()
    spec=json.loads(spec_path.read_text())
    directions=spec["directions"]
    require(2 <= len(directions) <= 3, "Write two or three independent compositions.")
    require(bool(spec.get("brief","").strip()), "Provide a subject-specific brief.")
    content=spec["content"]
    required=spec["required"]
    require(isinstance(required,list) and len(set(required))>=3 and set(required).issubset(content),
            "Compare at least three shared content items: identity, proposition, action or equivalent.")
    fonts={"system":"system-ui,sans-serif","serif":"Georgia,serif","mono":"ui-monospace,monospace"}
    font_css=[]
    for i,(key,entry) in enumerate(spec.get("fonts",{}).items()):
        require(key not in fonts, f"Duplicate font: {key}")
        family=f"StudyFont{i}"
        src=asset(base, entry["file"], FONTS)
        font_css.append(f'@font-face{{font-family:{family};src:url("{src}");font-weight:100 900;font-display:block}}')
        fonts[key]=family+",sans-serif"
    css_fonts="".join(font_css)
    records=[]
    for i,d in enumerate(directions):
        require(bool(d.get("name","").strip()) and bool(d.get("intent","").strip()),"Name each direction and state its compositional idea.")
        require(set(d["frames"])==set(VIEWS),"Each direction needs wide and independently composed phone frames.")
        rec={"name":d["name"],"intent":d["intent"],"views":{}}
        for role in VIEWS:
            markup,css,size,boxes=build_frame(d,role,content,required,fonts,base)
            rec["views"][role]={"markup":markup,"css":css,"size":size,"boxes":boxes,"file":f"study-{i+1}-{role}.html"}
        records.append(rec)
    warnings=[]
    for i in range(len(records)):
        for j in range(i):
            for role in VIEWS:
                a,b=(records[k]["views"][role]["boxes"] for k in (i,j))
                displacement=mean(abs(v-w) for key in required for v,w in zip(a[key],b[key]))
                if displacement<0.045:
                    warnings.append(f"Directions {j+1} and {i+1}, {role}: shared content barely changes position or scale. Verify a genuinely different relationship, not only styling.")
    require(not out.exists() or (out.is_dir() and not any(out.iterdir())), "Choose a new, empty output directory.")
    out.mkdir(parents=True,exist_ok=True)
    groups={role:[] for role in VIEWS}
    for i,rec in enumerate(records):
        for role,view in rec["views"].items():
            p=out/view["file"]
            p.write_text(wrap(rec["name"]+" — "+role,view["markup"],css_fonts+view["css"]))
            w,h=view["size"]
            scale=min(1,580/w,520/h) if role=="wide" else min(1,280/w,520/h)
            groups[role].append(f'<article><h3>{i+1}. {esc(rec["name"])}</h3><p>{esc(rec["intent"])}</p>'
                f'<a href="{p.name}">{w} × {h} — open at full size</a>'
                f'<div class="frame" style="width:{w*scale:.1f}px;height:{h*scale:.1f}px">'
                f'<iframe title="{esc(rec["name"]+" "+role)}" sandbox src="{p.name}" '
                f'style="width:{w}px;height:{h}px;transform:scale({scale:.6f});transform-origin:top left"></iframe></div></article>')
    report="<ul>"+"".join(f"<li>{esc(w)}</li>" for w in warnings)+"</ul>" if warnings else "<p>Geometry differs on the shared content. That is not a design-quality pass.</p>"
    board_css="body{font:15px system-ui;color:#222;background:#e9e9e7;padding:24px}h1{margin-top:0}h2{margin:28px 0 12px}h3{margin:0}article{background:#fff;padding:16px;border:1px solid #ccc;align-self:start}.views{display:flex;gap:16px;overflow-x:auto;align-items:start;padding-bottom:8px}.frame{overflow:hidden;background:#ddd;border:1px solid #aaa;margin-top:8px}iframe{border:0;pointer-events:none}a{color:#222}p{max-width:85ch}"
    body=("<h1>Composition studies</h1><p>"+esc(spec['brief'])+"</p><p>Internal visual trial, not a finished UI. Compare each viewport side by side, then open each actual-sized frame. Choose by clarity, subject specificity, crop, typography and meaningful next action.</p>"+report)
    for role in VIEWS:
        body+=f'<section><h2>{role.title()} comparison</h2><div class="views">'+''.join(groups[role])+'</div></section>'
    (out/"index.html").write_text(wrap("Composition studies",body,board_css))
    (out/"observations.json").write_text(json.dumps({"warnings":warnings,"frames":[{"name":r["name"],"wide":r["views"]["wide"]["file"],"phone":r["views"]["phone"]["file"]} for r in records]},indent=2))
    print(f"Created {out/'index.html'} and {len(records)*2} frames; {len(warnings)} structural observations.")


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("spec",type=Path)
    p.add_argument("output",type=Path)
    a=p.parse_args()
    try:
        run(a.spec.resolve(), a.output.resolve())
    except (KeyError, TypeError, ValueError, OSError) as e:
        p.error(str(e))
