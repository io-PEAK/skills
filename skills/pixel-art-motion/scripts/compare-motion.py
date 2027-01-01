#!/usr/bin/env python3
"""Inspect decoded motion in a chosen region. Match translated local patches to
distinguish coherent advection from changing color/shape. Not optical flow,
not a score, and unsuitable for a patch containing multiple independent layers.
No third-party python packages; FFmpeg/FFprobe required.
"""
import argparse, collections, json, math, statistics, subprocess
from pathlib import Path

def compare_pair(a,b,w,h,radius=3,sample=2):
    # Use the SAME interior samples for every candidate, avoiding bias at edges.
    pts=[(x,y,(y*w+x)*3) for y in range(radius,h-radius,sample)
         for x in range(radius,w-radius,sample)]
    if not pts: raise ValueError("patch too small for search radius")
    def loss(dx,dy):
        offset=(dy*w+dx)*3
        # Exact RGB mismatch on the same samples; normalized mean color change
        # as tie-breaker. Native lossless indexed GIFs are the intended input.
        m=d=0
        for _,_,i in pts:
            j=i+offset
            dr=abs(a[i]-b[j]); dg=abs(a[i+1]-b[j+1]); db=abs(a[i+2]-b[j+2])
            d+=dr+dg+db
            m+=bool(dr or dg or db)
        return m,d
    candidates=[(loss(dx,dy),dx,dy) for dy in range(-radius,radius+1)
                for dx in range(-radius,radius+1)]
    candidates.sort(key=lambda v:(v[0],abs(v[1])+abs(v[2]),v[2],v[1]))
    best,x,y=candidates[0]
    ties=sum(c[0]==best for c in candidates)
    before=loss(0,0)
    return {"dx":x,"dy":y,"ambiguous":ties>1,"equal_candidates":ties,
            "uncompensated_change":round(before[0]/len(pts),5),
            "compensated_change":round(best[0]/len(pts),5),
            "uncompensated_rgb_delta":round(before[1]/(len(pts)*765),6),
            "compensated_rgb_delta":round(best[1]/(len(pts)*765),6)}

def run(a):
    meta=json.loads(subprocess.check_output(["ffprobe","-v","error","-select_streams","v:0",
        "-show_entries","stream=width,height","-of","json",str(a.clip)]))["streams"][0]
    W,H=meta["width"],meta["height"]
    if W%a.down or H%a.down: raise ValueError("noninteger native reduction")
    W,H=W//a.down,H//a.down
    x,y,w,h=a.region
    if min(x,y)<0 or min(w,h)<=2*a.radius or x+w>W or y+h>H:
        raise ValueError("region outside native frame or too small")
    filt=f"scale={W}:{H}:flags=neighbor,crop={w}:{h}:{x}:{y}:exact=1"
    if a.skip>1: filt+=f",select=not(mod(n\\,{a.skip}))"
    cmd=["ffmpeg","-v","error","-i",str(a.clip),"-map","0:v:0","-an","-vf",filt,
         "-fps_mode","passthrough","-pix_fmt","rgb24","-f","rawvideo","-"]
    nbytes=w*h*3; out=[]; first=prev=None
    with subprocess.Popen(cmd,stdout=subprocess.PIPE) as proc:
        i=0
        while True:
            chunk=proc.stdout.read(nbytes)
            if not chunk: break
            if len(chunk)!=nbytes: raise ValueError("partial frame")
            if first is None: first=chunk
            if prev is not None:
                out.append({"from":(i-1)*a.skip,"to":i*a.skip,
                            **compare_pair(prev,chunk,w,h,a.radius,a.sample)})
            prev=chunk; i+=1
        if proc.wait()!=0: raise ValueError("decode failed")
    if len(out)<1: raise ValueError("need consecutive frames")
    # Only compare loop seam if all actual successive frames sampled.
    seam=compare_pair(prev,first,w,h,a.radius,a.sample) if a.skip==1 else None
    unique=[r for r in out if not r["ambiguous"]]
    shifts=collections.Counter((r["dx"],r["dy"]) for r in unique)
    return {"region_native":[x,y,w,h],"sample_every_frame":a.skip,
            "sample_pixel_stride":a.sample,"search_radius":a.radius,
            "pairs":len(out),"ambiguous_pairs":len(out)-len(unique),
            "distinct_unambiguous_shifts":[{"dx":v[0],"dy":v[1],"count":c}
                for v,c in shifts.most_common()],
            "mean_uncompensated_change":statistics.mean(r["uncompensated_change"] for r in out),
            "mean_compensated_change":statistics.mean(r["compensated_change"] for r in out),
            "max_compensated_change":max(r["compensated_change"] for r in out),
            "seam":seam,"details":out,
            "interpretation":"A low compensated residual supports rigid/advected translation in this particular patch; a high residual can be valid changing form/light, mixed layers, occlusion, compression, or flicker. Ambiguous matches are not reliable direction evidence. Watch the actual clip, study key poses and choose a meaningful patch. Loop compression or skipped frames must not be confused with native action."}

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("clip",type=Path)
    p.add_argument("--region",nargs=4,type=int,required=True,metavar=("X","Y","W","H"),
                   help="region in native pixels after --down")
    p.add_argument("--down",type=int,default=1)
    p.add_argument("--radius",type=int,default=3)
    p.add_argument("--sample",type=int,default=2)
    p.add_argument("--skip",type=int,default=1)
    p.add_argument("--out",type=Path)
    a=p.parse_args()
    if min(a.down,a.radius,a.sample,a.skip)<1 or a.radius>16 or not a.clip.is_file():
        p.error("invalid arguments")
    if a.out and a.out.exists(): p.error("refusing to overwrite existing report")
    result=run(a)
    if a.out: a.out.write_text(json.dumps(result,indent=2)+"\n")
    print(json.dumps({k:v for k,v in result.items() if k!="details"},indent=2))
if __name__=="__main__": main()
