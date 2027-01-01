/* Browser evaluate with {container:"#card", parts:{caption:"#caption",badge:"#badge"},
   expected:{caption:{left:[12,18],bottom:8},badge:{right:[8,16],top:[8,16]}},tolerance:1}
   Any rendered elements. Expected sides are a number or inclusive range; omit
   for descriptive measurement. Intentional overflow/full bleed is allowed.
   Measurements are CSS-pixel bounding boxes; inspect actual ink, clipping,
   transforms and deliberate overlaps in rendered crops too. */
({container,parts,expected={},tolerance=1})=>{
 const get=x=>typeof x==="string"?document.querySelector(x):x;
 const rect=el=>{
  if(!el)throw Error("Missing element");
  const r=el.getBoundingClientRect();if(!r.width||!r.height||getComputedStyle(el).visibility==="hidden")throw Error("Not rendered");
  return r;
 };
 const h=rect(get(container)),round=v=>Math.round(v*100)/100,results={},flags=[];
 if(!parts||typeof parts!=="object"||Array.isArray(parts)||!Object.keys(parts).length)throw Error("Provide named parts");
 for(const [name,selector] of Object.entries(parts)){
  const r=rect(get(selector)),gaps={top:round(r.top-h.top),right:round(h.right-r.right),bottom:round(h.bottom-r.bottom),left:round(r.left-h.left)};
  results[name]=gaps;
  for(const side of ["top","right","bottom","left"]){
   const e=expected[name]?.[side];if(e==null)continue;
   const [lo,hi]=Array.isArray(e)?e:[e,e];
   if(!Number.isFinite(lo)||!Number.isFinite(hi)||lo>hi)throw Error("Invalid expected range: "+name+"."+side);
   if(gaps[side]<lo-tolerance||gaps[side]>hi+tolerance)flags.push({part:name,side,actual:gaps[side],expected:[lo,hi]});
  }
 }
 return {container:{width:round(h.width),height:round(h.height)},parts:results,flags};
}
