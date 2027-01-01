#!/usr/bin/env python3
"""Extract chronological, optionally wrapped frame inspection boards using FFmpeg.
No external Python libraries; no automatic motion-quality judgment.
"""
import argparse, json, math, subprocess as sp
from pathlib import Path

def run(args, data=None):
    return sp.check_output(args, input=data)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("video",type=Path)
    p.add_argument("output",type=Path,help="PNG contact sheet")
    p.add_argument("--start",type=int,default=0,help="zero-based decoded frame index")
    p.add_argument("--count",type=int,default=12)
    p.add_argument("--stride",type=int,default=1)
    p.add_argument("--columns",type=int,default=4)
    p.add_argument("--crop",nargs=4,type=int,metavar=("X","Y","W","H"))
    p.add_argument("--down",type=int,default=1,help="integer reduction for an already integer-upscaled clip")
    p.add_argument("--up",type=int,default=1,help="nearest-neighbor enlargement")
    p.add_argument("--wrap",action="store_true",help="include the loop seam in displayed order")
    a=p.parse_args()
    if not a.video.is_file() or a.output.exists() or a.output.suffix.lower()!=".png":
        p.error("input must be a local file; output must be a new PNG")
    if not (1<=a.count<=64 and 1<=a.columns<=8 and a.stride>=1 and 1<=a.down<=8 and 1<=a.up<=8 and a.start>=0):
        p.error("invalid board or sampling parameters")
    if a.output.with_suffix(".json").exists():
        p.error("paired JSON already exists")
    meta=json.loads(run(["ffprobe","-v","error","-select_streams","v:0","-count_frames",
        "-show_entries","stream=width,height,nb_read_frames,r_frame_rate","-of","json",str(a.video)]))["streams"][0]
    W,H,n=int(meta["width"]),int(meta["height"]),int(meta["nb_read_frames"])
    if n<1 or a.start>=n: p.error("start outside decoded sequence")
    x,y,w,h=a.crop or (0,0,W,H)
    if min(x,y)<0 or min(w,h)<1 or x+w>W or y+h>H or w%a.down or h%a.down:
        p.error("crop bounds or integer scale invalid")
    order=[a.start+i*a.stride for i in range(a.count)]
    if a.wrap: order=[i%n for i in order]
    elif max(order)>=n: p.error("frame range exceeds clip; reduce count or use --wrap")
    indices=sorted(set(order))
    fw,fh=w//a.down*a.up,h//a.down*a.up
    cols=min(a.columns,len(order));rows=math.ceil(len(order)/cols)
    gap=2;header=12
    bw=cols*(fw+gap)+gap;bh=rows*(fh+header+gap)+gap
    if fw*fh*len(indices)*3>128*1024**2 or bw*bh*3>128*1024**2:
        p.error("board too large; crop, downsample exactly or use fewer frames")
    expression="+".join(f"eq(n\\,{i})" for i in indices)
    vf=f"select={expression},crop={w}:{h}:{x}:{y}:exact=1,scale={fw}:{fh}:flags=neighbor"
    raw=run(["ffmpeg","-v","error","-i",str(a.video),"-map","0:v:0","-an","-vf",vf,
             "-fps_mode","passthrough","-pix_fmt","rgb24","-f","rawvideo","-"])
    size=fw*fh*3
    if len(raw)!=size*len(indices): raise SystemExit("decoded frame count mismatch")
    frames={i:raw[j*size:(j+1)*size] for j,i in enumerate(indices)}
    # Small bitmap frame labels avoid platform font dependencies.
    glyphs=dict(zip("0123456789",[
        "111101101101111","010110010010111","111001111100111","111001111001111",
        "101101111001001","111100111001111","111100111101111","111001001001001",
        "111101111101111","111101111001111"]))
    canvas=bytearray(bytes([24,27,33])*(bw*bh))
    def pixel(px,py,color):
        if 0<=px<bw and 0<=py<bh:
            canvas[(py*bw+px)*3:(py*bw+px)*3+3]=color
    for j,i in enumerate(order):
        ox=gap+(j%cols)*(fw+gap);oy=gap+(j//cols)*(fh+header+gap)
        for k,c in enumerate(str(i)):
            for z,v in enumerate(glyphs[c]):
                if v=="1": pixel(ox+2+k*4+z%3,oy+2+z//3,b"\xee\xee\xee")
        data=frames[i]
        for row in range(fh):
            dest=((oy+header+row)*bw+ox)*3
            canvas[dest:dest+fw*3]=data[row*fw*3:(row+1)*fw*3]
    ppm=f"P6\n{bw} {bh}\n255\n".encode()+canvas
    sp.run(["ffmpeg","-v","error","-n","-f","image2pipe","-vcodec","ppm","-i","-",
            "-frames:v","1",str(a.output)],input=ppm,check=True)
    report={"source_dimensions":[W,H],"decoded_frames":n,"source_reported_rate":meta.get("r_frame_rate"),
            "crop":[x,y,w,h],"display_dimensions":[fw,fh],"frame_order":order,
            "loop_seam_present":any(i>j for i,j in zip(order,order[1:])),
            "note":"Indices are decoded frame order, not a claim of uniform timing or artistic quality."}
    a.output.with_suffix(".json").write_text(json.dumps(report,indent=2)+"\n")
    print(json.dumps(report))
if __name__=="__main__":
    main()
