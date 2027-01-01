/* Evaluate in browser with {selector:"#form-or-panel"} while using synthetic test inputs.
   Returns field semantics, actual native validity and exposed error linkage.
   No values, clicks or submission. It cannot prove domain/server rules. */
({selector="form"}={})=>{
 const root=document.querySelector(selector);
 if(!root)throw Error("Missing form root");
 const visible=e=>{if(!e)return false;const r=e.getBoundingClientRect();return !!(r.width&&r.height)&&getComputedStyle(e).visibility!=="hidden"&&!e.closest("[hidden],[aria-hidden=true]")};
 const fields=[...root.querySelectorAll("input:not([type=hidden]):not([type=button]):not([type=submit]):not([type=reset]),select,textarea,[role=combobox],[role=spinbutton],[role=textbox],[role=slider],[role=checkbox],[role=switch],[role=radio],[contenteditable=true]")].filter(visible);
 const flags=[];
 const rows=fields.map((e,i)=>{
  const native=e instanceof HTMLInputElement||e instanceof HTMLSelectElement||e instanceof HTMLTextAreaElement;
  const type=native?e.type:e.getAttribute("role")||"contenteditable";
  const id=e.id||e.name||"field-"+i;
  const attrs=Object.fromEntries(["required","inputmode","autocomplete","min","max","step","minlength","maxlength","pattern","aria-required","aria-invalid","aria-errormessage","aria-describedby","aria-disabled"].map(k=>[k,e.getAttribute(k)]).filter(([,v])=>v!==null));
  const keys=["badInput","customError","patternMismatch","rangeOverflow","rangeUnderflow","stepMismatch","tooLong","tooShort","typeMismatch","valueMissing","valid"];
  const validity=native&&e.willValidate?Object.fromEntries(keys.map(k=>[k,e.validity[k]])):null;
  const descriptionIDs=(e.getAttribute("aria-describedby")||"").trim().split(/\s+/).filter(Boolean);
  const errorIDs=(e.getAttribute("aria-errormessage")||"").trim().split(/\s+/).filter(Boolean);
  const actualError=[...new Set([...errorIDs,...descriptionIDs])].map(id=>document.getElementById(id)).filter(e=>e&&visible(e)&&e.textContent.trim()&&(errorIDs.includes(e.id)||e.matches('[role=alert],[data-taste-feedback],.error,.field-error,.error-message')));
  const ariaInvalid=e.getAttribute("aria-invalid")==="true";
  if(ariaInvalid&&!actualError.length)flags.push({id,issue:"invalid-without-visible-linked-error"});
  if(type==="tel"&&!attrs.pattern&&!attrs.maxlength&&!attrs.minlength)flags.push({id,issue:"telephone-constraints-not-visible-in-DOM",hint:"Inspect the actual region-aware parser and reject invalid submission. DOM alone cannot prove validation."});
  return {id,type,native,attrs,validity,ariaInvalid,visibleLinkedError:actualError.length>0,disabled:!!e.disabled||attrs["aria-disabled"]==="true"};
 });
 return {fields:rows,flags,note:"Read-only rendered inventory; no field values or authoritative validation proof."};
}
