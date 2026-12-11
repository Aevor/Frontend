import fs from "node:fs";
import path from "node:path";
const sites=[
  {
    "slug": "cleardraft",
    "name": "ClearDraft",
    "tag": "Write naturally. Check your sources.",
    "color": "#6655b5",
    "tools": [
      [
        "humanize-text",
        "AI text humanizer",
        "Improve stiff English writing with a transparent local phrase editor or supported on-device AI. Review every change for meaning and attribution.",
        "humanize",
        "Use this for clearer, more natural phrasing in drafts you are permitted to edit. The basic editor replaces common wordy expressions; supported browsers can optionally run their own AI rewriter. Neither mode guarantees a detector result."
      ],
      [
        "plagiarism-checker",
        "Plagiarism checker — compare sources",
        "Compare a draft against source text you provide and identify matching phrases. No uploads, account or web-wide claims.",
        "overlap",
        "Paste your draft and a source. The tool measures exact normalized five-word phrase coverage in your draft and shows examples. It is a similarity check, not proof of plagiarism; quotations and common phrases can match, and uncopied or paraphrased material may not match. Add citations and verify against additional sources."
      ],
      [
        "word-counter",
        "Word and reading time counter",
        "Count words, characters, sentences and estimated reading time for an essay or article.",
        "words",
        "Reading time is estimated at 200 words per minute. Sentence counts are approximate; abbreviations and punctuation may affect them."
      ]
    ]
  },
  {
    "slug": "uploadready",
    "name": "UploadReady",
    "tag": "Make files fit the form.",
    "color": "#147c70",
    "tools": [
      [
        "compress-image",
        "Compress image to a target KB",
        "Convert a photo to JPEG and find a compression setting that fits the requested maximum file size when possible.",
        "compress",
        "Select an image and a limit in decimal KB (1 KB = 1,000 bytes). The tool tries progressively lower JPEG quality without altering dimensions. If even minimum quality is too large, resize the image first. Transparent areas become white."
      ],
      [
        "resize-image",
        "Resize image to exact pixels",
        "Resize a JPG, PNG or WebP image to exact pixel dimensions, with crop or stretch options.",
        "resize",
        "Set the width and height in pixels. Cover crops from the center without distorting proportions; stretch fills the frame but may distort it. Exported images are JPEG with a white background."
      ],
      [
        "convert-image",
        "Convert image to JPG, PNG or WebP",
        "Convert a supported image format locally and download the result.",
        "convert",
        "Choose an output type and export your image. JPEG removes transparency; PNG preserves it. WebP availability depends on your browser. Original metadata is not preserved."
      ]
    ]
  },
  {
    "slug": "tablefix",
    "name": "TableFix",
    "tag": "Clean messy spreadsheets in seconds.",
    "color": "#136d96",
    "tools": [
      [
        "csv-to-json",
        "CSV to JSON converter",
        "Convert a comma-separated table with unique column headers into a JSON array.",
        "csvjson",
        "Paste CSV with a header row. Quoted commas, escaped double quotes and multiline quoted cells are supported. The converter preserves cell values as strings and rejects duplicate or empty column names."
      ],
      [
        "remove-duplicate-rows",
        "Remove duplicate CSV rows",
        "Find and remove exact duplicate rows while preserving the first occurrence and header.",
        "dedupe",
        "Paste a CSV table. Duplicate rows are compared by parsed cell values, not formatting. The first row is kept as a header. The result is regenerated as valid CSV."
      ],
      [
        "csv-validator",
        "CSV validator and column checker",
        "Check CSV quoting, empty headers and inconsistent row lengths before importing a file.",
        "csvcheck",
        "Paste your CSV and inspect the row count, column count and irregular records. A structurally valid CSV can still contain invalid values for your destination application."
      ]
    ]
  },
  {
    "slug": "jsonworkbench",
    "name": "JSON Workbench",
    "tag": "Make structured data readable.",
    "color": "#315eab",
    "tools": [
      [
        "json-formatter",
        "JSON formatter and validator",
        "Pretty-print valid JSON, or see a parser error when the input is invalid.",
        "format",
        "Paste JSON and format it with two-space indentation. This is strict JSON: comments, trailing commas and single-quoted keys are not supported. JavaScript number precision limits apply."
      ],
      [
        "json-compare",
        "JSON comparison tool",
        "Compare two JSON values and report changed, added or removed paths.",
        "diff",
        "Objects are compared by key rather than order. Arrays are compared by index. Changes are reported using JSON Pointer paths with escaped slash and tilde characters."
      ],
      [
        "json-paths",
        "JSON path extractor",
        "List leaf paths and values from nested JSON using standard JSON Pointer notation.",
        "paths",
        "Each primitive value, empty array or empty object is reported at its JSON Pointer. This is useful for understanding nested API responses and mapping fields."
      ]
    ]
  },
  {
    "slug": "datedesk",
    "name": "DateDesk",
    "tag": "Get dates and deadlines right.",
    "color": "#9b4f22",
    "tools": [
      [
        "days-between",
        "Days between two dates",
        "Calculate elapsed calendar days and inclusive days between two dates.",
        "days",
        "Enter two calendar dates. The result uses UTC date arithmetic to avoid daylight-saving differences. Inclusive count includes both endpoints."
      ],
      [
        "business-days",
        "Business days calculator",
        "Count Monday-to-Friday days in a date range, including both endpoints.",
        "business",
        "Enter the start and end dates. Weekdays are counted inclusively. Public holidays are not subtracted, so check local holiday calendars before using the result for a deadline."
      ],
      [
        "add-days",
        "Add or subtract days from a date",
        "Find a date a specified number of calendar days before or after your starting date.",
        "add",
        "Enter a date and a signed whole number of days. Negative numbers subtract days. The result is a calendar date rather than a timestamp."
      ]
    ]
  }
];
const css=":root{font-family:Inter,ui-sans-serif,system-ui,-apple-system,sans-serif;color:#172234;background:#f4f6f9;font-size:16px;--accent:#315eab}*{box-sizing:border-box}body{margin:0;line-height:1.55}a{color:var(--accent)}header{background:white;border-bottom:1px solid #dde3ea}nav,main,footer{max-width:1050px;margin:auto;padding:18px 24px}nav{display:flex;align-items:center;gap:18px;flex-wrap:wrap}nav a{text-decoration:none;font-weight:600;font-size:.9rem}nav .brand{font-weight:800;font-size:1.25rem;color:#172234;margin-right:auto;letter-spacing:-.04em}.brand span{color:var(--accent)}main{padding-top:44px;padding-bottom:50px}h1{font-size:clamp(2rem,5vw,3.4rem);line-height:1.09;letter-spacing:-.055em;margin:10px 0 15px}h2{letter-spacing:-.025em;margin-top:0}h3{margin:0 0 8px}.eyebrow{color:var(--accent);font-size:.77rem;letter-spacing:.13em;text-transform:uppercase;font-weight:800}.lead{font-size:1.12rem;color:#526077;max-width:740px;margin-bottom:28px}.panel{background:#fff;border:1px solid #dce3eb;border-radius:18px;padding:26px;box-shadow:0 8px 28px #17223408;margin:22px 0}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}.tile{display:block;text-decoration:none;border:1px solid #dce3eb;background:white;padding:22px;border-radius:14px;color:#172234}.tile:hover{border-color:var(--accent)}.tile p{font-size:.9rem;color:#536176}.tile strong{color:var(--accent)}label{display:block;font-weight:650;margin:14px 0 6px}textarea,input,select{font:inherit;width:100%;padding:12px;border:1px solid #bac5d3;border-radius:9px;background:#fcfdff;color:#172234}textarea{min-height:180px;resize:vertical}textarea[readonly]{background:#f5f7fb}button,.btn{display:inline-block;background:var(--accent);color:white;border:0;border-radius:9px;font:inherit;font-weight:700;padding:12px 18px;text-decoration:none;cursor:pointer}button.secondary{background:#e9edf3;color:#172234}button:disabled{opacity:.6;cursor:wait}.actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}.hint{font-size:.87rem;color:#526077}.status{white-space:pre-wrap;color:#384967;font-weight:650;margin:12px 0}.split{display:grid;grid-template-columns:1fr 1fr;gap:16px}img{max-width:100%;max-height:320px;object-fit:contain;margin:12px 0}footer{color:#59677b;font-size:.88rem;border-top:1px solid #dce3eb}footer a{margin-right:16px}pre{overflow:auto}a:focus-visible,button:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible{outline:3px solid #e4a43a;outline-offset:3px}[hidden]{display:none!important}@media(max-width:620px){nav,main,footer{padding-left:16px;padding-right:16px}main{padding-top:30px}.panel{padding:17px}.split{grid-template-columns:1fr}nav{gap:12px}nav .brand{width:100%}}";
function core(){
  const words=s=>s.match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu)||[];
  const phrases=[["in order to","to"],["at this point in time","now"],["due to the fact that","because"],["a large number of","many"],["a sufficient number of","enough"],["for the purpose of","to"],["in the event that","if"],["with regard to","about"],["prior to","before"],["subsequent to","after"],["utilize","use"],["commence","start"],["approximately","about"],["in conclusion","to sum up"],["it is important to note that","note that"],["furthermore","also"],["in addition","also"]];
  function humanize(s){let changes=0;for(const [a,b] of phrases){s=s.replace(new RegExp("\\b"+a+"\\b","gi"),m=>{changes++;return m===m.toUpperCase()?b.toUpperCase():m[0]===m[0].toUpperCase()?b[0].toUpperCase()+b.slice(1):b;});}return {text:s,changes};}
  function overlap(a,b){const x=words(a.toLowerCase()),y=words(b.toLowerCase());if(x.length<5||y.length<5)throw Error("Both texts need at least five words.");const ref=new Set();for(let i=0;i<=y.length-5;i++)ref.add(y.slice(i,i+5).join(" "));const seen=new Set(),covered=new Set();for(let i=0;i<=x.length-5;i++){const p=x.slice(i,i+5).join(" ");if(ref.has(p)){seen.add(p);for(let j=i;j<i+5;j++)covered.add(j);}}return {draftWords:x.length,matchedWords:covered.size,coverage:Math.round(1000*covered.size/x.length)/10,examples:[...seen].slice(0,30)};}
  function parseCSV(s){if(!s.trim())throw Error("Paste CSV first.");s=s.replace(/^\uFEFF/,"");const out=[];let row=[],f="",q=false,closed=false;const end=()=>{row.push(f);f="";closed=false;};const line=()=>{end();out.push(row);row=[];};for(let i=0;i<s.length;i++){const c=s[i];if(q){if(c==='"'){if(s[i+1]==='"'){f+='"';i++;}else{q=false;closed=true;}}else f+=c;continue;}if(c===","){end();continue;}if(c==="\n"||c==="\r"){if(c==="\r"&&s[i+1]==="\n")i++;line();continue;}if(closed)throw Error("Unexpected character after quoted field at character "+(i+1));if(c==='"'){if(f!=="")throw Error("Unexpected quote at character "+(i+1));q=true;}else f+=c;}if(q)throw Error("Unclosed quoted field.");if(row.length||f.length||closed||!/[\\n\\r]$/.test(s)){if(!/[\n\r]$/.test(s)||row.length||f.length||closed)line();}return out;}
  function csvString(rows){return rows.map(row=>row.map(v=>/[",\r\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v).join(",")).join("\r\n");}
  function csvCheck(rows){const h=rows[0]||[];const issues=[];if(h.some(x=>!x.trim()))issues.push("Empty header name.");if(new Set(h.map(x=>x.trim())).size!==h.length)issues.push("Duplicate header names.");rows.forEach((r,i)=>{if(r.length!==h.length)issues.push("Record "+(i+1)+": expected "+h.length+" fields, found "+r.length+".");});return {records:rows.length-1,columns:h.length,issues};}
  function csvJSON(rows){const q=csvCheck(rows);if(q.issues.length)throw Error(q.issues.join("\n"));return rows.slice(1).map(r=>Object.fromEntries(rows[0].map((h,i)=>[h.trim(),r[i]])));}
  function dedupe(rows){const seen=new Set();return [rows[0],...rows.slice(1).filter(r=>{const k=JSON.stringify(r);if(seen.has(k))return false;seen.add(k);return true;})];}
  const ptr=(p,k)=>p+"/"+String(k).replace(/~/g,"~0").replace(/\//g,"~1");
  function diff(a,b,p="",out=[]){if(Object.is(a,b))return out;const obj=x=>x!==null&&typeof x==="object";if(obj(a)&&obj(b)&&Array.isArray(a)===Array.isArray(b)){for(const k of new Set([...Object.keys(a),...Object.keys(b)])){if(!Object.hasOwn(a,k))out.push({path:ptr(p,k),change:"added",after:b[k]});else if(!Object.hasOwn(b,k))out.push({path:ptr(p,k),change:"removed",before:a[k]});else diff(a[k],b[k],ptr(p,k),out);}}else out.push({path:p,change:"changed",before:a,after:b});return out;}
  function paths(x,p="",out=[]){if(x!==null&&typeof x==="object"&&Object.keys(x).length)for(const k of Object.keys(x))paths(x[k],ptr(p,k),out);else out.push({path:p,value:x});return out;}
  const DAY=86400000;
  function date(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error("Enter a valid date.");const d=new Date(s+"T00:00:00Z");if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==s)throw Error("Invalid calendar date.");return +d;}
  function days(a,b){let n=(date(b)-date(a))/DAY;return {elapsedDays:Math.abs(n),inclusiveDays:Math.abs(n)+1,order:n<0?"End precedes start":"Start precedes or equals end"};}
  function business(a,b){let x=date(a),y=date(b);if(x>y)[x,y]=[y,x];let n=(y-x)/DAY+1,count=Math.floor(n/7)*5;for(let i=0;i<n%7;i++){const d=new Date(x+i*DAY).getUTCDay();if(d>0&&d<6)count++;}return {weekdays:count,calendarDays:n,weekendDays:n-count};}
  function add(a,n){if(!Number.isInteger(n)||Math.abs(n)>3650000)throw Error("Enter a whole number of days within +/- 3,650,000.");const d=new Date(date(a)+n*DAY),v=d.toISOString().split("T")[0];if(!/^\d{4}-\d{2}-\d{2}$/.test(v)||v.startsWith("0000"))throw Error("Result outside supported years 0001–9999.");return v;}
  return {words,humanize,overlap,parseCSV,csvString,csvCheck,csvJSON,dedupe,diff,paths,days,business,add};
}
function browser(mode){
  const C=core(),$=id=>document.getElementById(id),v=id=>$(id).value,form=$("tool"),status=$("status"),result=$("result"),button=$("run");let url=null;
  function show(s){result.value=typeof s==="string"?s:JSON.stringify(s,null,2);$("output").hidden=false;}
  const get=id=>v(id).trim();
  const read=id=>{const s=v(id);if(!s.trim())throw Error("Enter some text first.");if(s.length>500000)throw Error("Input exceeds the 500,000 character limit.");return s;};
  const canvasBlob=(c,type,quality)=>new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error("Browser could not encode this image.")),type,quality));
  async function image(){
    const f=$("file").files[0];if(!f)throw Error("Choose an image first.");if(f.size>30e6)throw Error("Choose a file smaller than 30 MB.");const im=await createImageBitmap(f);try{
      let w=im.width,h=im.height,type="image/jpeg";
      if(mode==="resize"){w=Number(v("width"));h=Number(v("height"));if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w>8000||h>8000)throw Error("Dimensions must be whole numbers from 1 to 8000.");}
      if(w*h>32e6)throw Error("Image exceeds 32 million pixels.");if(mode==="convert")type=v("format");
      const c=document.createElement("canvas");c.width=w;c.height=h;const ctx=c.getContext("2d");if(type==="image/jpeg"){ctx.fillStyle="#fff";ctx.fillRect(0,0,w,h);}
      if(mode==="resize"&&v("fit")==="cover"){const scale=Math.max(w/im.width,h/im.height),a=im.width*scale,b=im.height*scale;ctx.drawImage(im,(w-a)/2,(h-b)/2,a,b);}else ctx.drawImage(im,0,0,w,h);
      let b;
      if(mode==="compress"){const max=Number(v("kb"))*1000;if(!Number.isFinite(max)||max<1000||max>20e6)throw Error("Choose 1–20,000 KB.");for(let i=95;i>=5;i-=5){const candidate=await canvasBlob(c,type,i/100);b=candidate;if(b.size<=max)break;}if(b.size>max)throw Error("Cannot meet that size at the current dimensions. Resize first.");}
      else b=await canvasBlob(c,type,.92);
      if(b.type!==type)throw Error("Your browser does not support this output format.");if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(b);const dl=$("image-download");dl.href=url;dl.download="aevor-image."+({"image/jpeg":"jpg","image/png":"png","image/webp":"webp"}[type]);dl.hidden=false;$("preview").src=url;$("preview").hidden=false;show({originalBytes:f.size,outputBytes:b.size,width:w,height:h,format:b.type});
    }finally{im.close();}
  }
  async function run(e){e.preventDefault();button.disabled=true;status.textContent="Working…";$("output").hidden=true;if($("image-download")){$("image-download").hidden=true;$("preview").hidden=true;}try{
    if(["compress","resize","convert"].includes(mode))await image();
    else if(mode==="humanize"){const r=C.humanize(read("a"));show(r.text);status.textContent=r.changes+" phrase edits. Review meaning and citations.";return;}
    else if(mode==="overlap")show(C.overlap(read("a"),read("b")));
    else if(mode==="words"){const s=read("a"),n=C.words(s).length;show({words:n,characters:[...s].length,charactersExcludingWhitespace:[...s.replace(/\s/g,"")].length,approximateSentences:s.split(/[.!?]+/).filter(x=>x.trim()).length,estimatedReadingMinutes:Math.ceil(n/200)});}
    else if(mode==="csvjson")show(C.csvJSON(C.parseCSV(read("a"))));
    else if(mode==="dedupe"){const r=C.parseCSV(read("a"));const q=C.csvCheck(r);if(q.issues.length)throw Error(q.issues.join("\n"));const d=C.dedupe(r);show(C.csvString(d));status.textContent=(r.length-d.length)+" duplicates removed.";return;}
    else if(mode==="csvcheck")show(C.csvCheck(C.parseCSV(read("a"))));
    else if(mode==="format")show(JSON.stringify(JSON.parse(read("a")),null,2));
    else if(mode==="diff")show(C.diff(JSON.parse(read("a")),JSON.parse(read("b"))));
    else if(mode==="paths")show(C.paths(JSON.parse(read("a"))));
    else if(mode==="days")show(C.days(get("start"),get("end")));
    else if(mode==="business")show(C.business(get("start"),get("end")));
    else if(mode==="add")show(C.add(get("start"),Number(get("number"))));
    status.textContent="Done. Your input was processed on this device.";
  }catch(err){status.textContent=err.message||"Unable to process input."; }finally{button.disabled=false;}}
  form.addEventListener("submit",run);
  $("copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(result.value);status.textContent="Copied.";}catch{result.focus();result.select();status.textContent="Selected; use your device’s copy command."; }});
  $("download").addEventListener("click",()=>{const u=URL.createObjectURL(new Blob([result.value],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=u;a.download=mode==="dedupe"?"clean.csv":["csvjson","format","diff","paths"].includes(mode)?"result.json":"result.txt";a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);});
  if($("local-ai")){$("local-ai").addEventListener("click",async()=>{const btn=$("local-ai");btn.disabled=true;let rw;try{if(!globalThis.Rewriter)throw Error("On-device AI unavailable in this browser. Use the phrase editor instead.");const input=read("a");const opts={tone:"more-casual",format:"plain-text",length:"as-is",sharedContext:"Improve clarity and natural phrasing. Preserve meaning, citations, names and numbers."};const availability=await Rewriter.availability(opts);if(availability==="unavailable")throw Error("On-device model unavailable. Use the phrase editor instead.");status.textContent="Starting on-device AI. A model download may be required.";rw=await Rewriter.create({...opts,monitor(m){m.addEventListener("downloadprogress",e=>{status.textContent="Downloading local model: "+Math.round(e.loaded*100)+"%";});}});show(await rw.rewrite(input));status.textContent="On-device rewrite complete. Verify facts and citations.";}catch(err){status.textContent=err.message||"On-device AI failed.";}finally{rw?.destroy();btn.disabled=false;}});}
}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function fields(mode){
 const area=(id,label,placeholder)=>`<label for="${id}">${label}</label><textarea id="${id}" placeholder="${esc(placeholder)}" maxlength="500000" required></textarea>`;
 const input=(id,label,type,more="")=>`<label for="${id}">${label}</label><input id="${id}" type="${type}" ${more} required>`;
 if(["compress","resize","convert"].includes(mode)){return input("file","Choose an image","file",'accept="image/jpeg,image/png,image/webp,image/gif,image/bmp"')+(mode==="compress"?input("kb","Maximum KB","number",'min="1" max="20000" value="50"'):mode==="resize"?`<div class="split"><div>${input("width","Width (px)","number",'min="1" max="8000" value="600"')}</div><div>${input("height","Height (px)","number",'min="1" max="8000" value="400"')}</div></div><label for="fit">Fit method</label><select id="fit"><option value="cover">Center crop</option><option value="stretch">Stretch</option></select>`:`<label for="format">Output format</label><select id="format"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option></select>`);}
 if(["days","business","add"].includes(mode))return input("start","Start date","date")+(mode==="add"?input("number","Days to add (negative to subtract)","number",'step="1" value="30"'):input("end","End date","date"));
 const sample=mode.startsWith("csv")||mode==="dedupe"?"name,score\nAlex,42\nAlex,42\nSam,18":["format","diff","paths"].includes(mode)?'{"name":"Alex","scores":[1,2]}':"Paste your text here…";
 return area("a",mode==="overlap"?"Your draft":mode==="diff"?"First JSON":"Your input",sample)+(["overlap","diff"].includes(mode)?area("b",mode==="overlap"?"Reference source":"Second JSON",mode==="diff"?'{"name":"Alex","scores":[1,3]}':"Paste the source you want to compare."): "");
}
function page(site,tool,base,kind="home"){
 const [slug,title,desc,mode,guide]=tool||["",site.name,site.tag,"",""];
 const path=tool?"/"+slug+"/":kind==="home"?"/":"/"+kind+"/";
 const pageTitle=kind==="home"&&!tool?site.name+" — Free online tools":kind==="home"?title+" | "+site.name:kind==="privacy"?"Privacy | "+site.name:"About | "+site.name;
 const description=tool?desc:kind==="home"?site.tag+" Free browser-based tools by Aevor. No account required.":kind==="privacy"?"How "+site.name+" processes your inputs.":"About "+site.name+" and its tools.";
 const links=site.tools.map(t=>`<a href="/${t[0]}/">${esc(t[1])}</a>`).join("");
 const tiles=site.tools.map(t=>`<a class="tile" href="/${t[0]}/"><h3>${esc(t[1])}</h3><p>${esc(t[2])}</p><strong>Open tool →</strong></a>`).join("");
 const isImage=["compress","resize","convert"].includes(mode);
 let content;
 if(tool)content=`<p class="eyebrow">Free browser tool</p><h1>${esc(title)}</h1><p class="lead">${esc(desc)}</p><section class="panel"><form id="tool">${fields(mode)}<div class="actions"><button id="run" type="submit">${mode==="humanize"?"Improve wording":isImage?"Process image":"Run tool"}</button>${mode==="humanize"?'<button class="secondary" id="local-ai" type="button">Try on-device AI</button>':""}</div></form><p class="status" id="status" role="status" aria-live="polite"></p><section id="output" hidden><label for="result">Result</label><textarea id="result" readonly></textarea><div class="actions"><button class="secondary" id="copy">Copy result</button><button class="secondary" id="download">Save result</button></div>${isImage?'<img id="preview" alt="Processed image preview" hidden><a id="image-download" class="btn" hidden>Download image</a>':""}</section><p class="hint">No sign-up. Your tool input is processed locally.</p></section><section class="panel"><h2>How it works</h2><p>${esc(guide)}</p></section><h2>More tools</h2><div class="grid">${tiles}</div>`;
 else if(kind==="privacy")content=`<p class="eyebrow">Transparency</p><h1>Privacy</h1><section class="panel"><p>Tool inputs are processed inside your browser and are not sent to an Aevor application server. This version does not include third-party advertising or analytics scripts. The hosting provider may keep ordinary access logs such as IP addresses and browser information.</p><p>Optional browser-managed AI may download a model under your browser provider's terms. Do not enter information you are not permitted to process. We will update this notice before enabling advertising or analytics.</p></section>`;
 else if(kind==="about")content=`<p class="eyebrow">Aevor consumer tools</p><h1>About ${esc(site.name)}</h1><section class="panel"><p>${esc(site.tag)} This is an Aevor project designed for quick, private, browser-based work. Each tool explains its limitations and runs without an account.</p><p>Report issues in the <a href="https://github.com/Aevor/Frontend/issues">Aevor Frontend issue tracker</a>. Do not include private files or text in public reports.</p></section><div class="grid">${tiles}</div>`;
 else content=`<p class="eyebrow">An Aevor project · Free tools</p><h1>${esc(site.tag)}</h1><p class="lead">Use ${esc(site.name)} without signing up. Pick a tool below and get a result directly in your browser.</p><div class="grid">${tiles}</div><section class="panel"><h2>Built for everyday work</h2><p>Fast, focused tools that explain what they do. No account, subscription or upload to an application server is required. Each tool includes its own usage guide and limitations.</p></section>`;
 const json=JSON.stringify({"@context":"https://schema.org","@type":"WebSite",name:site.name,...(base?{url:base+"/"}:{})}).replace(/</g,"\\u003c");
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(pageTitle)}</title><meta name="description" content="${esc(description)}">${base?`<link rel="canonical" href="${esc(base+path)}">`:'<meta name="robots" content="noindex">'}<meta property="og:title" content="${esc(pageTitle)}"><meta property="og:description" content="${esc(description)}"><meta name="theme-color" content="${site.color}"><script type="application/ld+json">${json}</script><link rel="stylesheet" href="/style.css"></head><body style="--accent:${site.color}"><header><nav aria-label="Main navigation"><a href="/" class="brand"><span>◆</span> ${esc(site.name)}</a>${links}</nav></header><main>${content}</main><footer><p>${esc(site.name)} · An Aevor project</p><a href="/about/">About</a><a href="/privacy/">Privacy</a><a href="/">All tools</a></footer>${tool?`<script src="/app.js" defer></script><script src="/${slug}/init.js" defer></script>`:""}</body></html>`;
}
const C=core();
if(process.argv.includes("--test")){
 const assert=(v,msg)=>{if(!v)throw Error(msg)};
 assert(C.humanize("In order to utilize it.").text==="To use it.","editor");
 assert(C.overlap("one two three four five six","one two three four five six").coverage===100,"match");
 assert(C.overlap("one two three four five six","seven eight nine ten eleven").coverage===0,"no match");
 assert(C.parseCSV('a,b\r\n"x,y","z""z"\r\n')[1][1]==='z"z',"CSV escaped quotes");
 assert(C.parseCSV('a,b\n"line\nbreak",x')[1][0]==="line\nbreak","CSV multiline");
 assert(C.csvJSON(C.parseCSV("a,b\nx,y"))[0].a==="x","CSV conversion");
 assert(C.dedupe(C.parseCSV("a,b\nx,y\nx,y")).length===2,"deduplication");
 assert(C.csvCheck(C.parseCSV("a,b\nx")).issues.length===1,"CSV validation");
 assert(C.diff({a:1},{a:2})[0].path==="/a","diff");
 assert(C.paths({"a/b":{"~":1}})[0].path==="/a~1b/~0","pointer");
 assert(C.days("2024-02-28","2024-03-01").elapsedDays===2,"leap year");
 assert(C.business("2024-03-01","2024-03-04").weekdays===2,"weekdays");
 assert(C.add("2024-02-28",1)==="2024-02-29","date addition");
 for(const s of sites)for(const t of s.tools){const h=page(s,t,"https://example.test");assert(h.includes('id="tool"')&&h.includes('rel="canonical"'),t[0]);}
 console.log("13 core and 15 page generation checks passed");
 process.exit(0);
}
const selected=process.argv[2]||"all";
if(selected!=="all"&&!sites.some(s=>s.slug===selected))throw Error("Unknown site");
const raw=(process.env.SITE_URL||process.env.RENDER_EXTERNAL_URL||"").trim().replace(/\/$/,"");
if(raw&&(!/^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(raw)))throw Error("SITE_URL must be an HTTPS origin");
if(raw&&selected==="all")throw Error("Set SITE_URL only when building one site");
for(const site of sites.filter(s=>selected==="all"||s.slug===selected)){
 const base=raw;
 const dir=path.resolve("dist",site.slug);fs.mkdirSync(dir,{recursive:true});
 function write(rel,data){const p=path.join(dir,rel);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,data);}
 write("style.css",css);
 write("app.js",core.toString()+"\n"+browser.toString());
 write("index.html",page(site,null,base));
 for(const tool of site.tools){write(tool[0]+"/index.html",page(site,tool,base));write(tool[0]+"/init.js","browser("+JSON.stringify(tool[3])+");");}
 for(const kind of ["about","privacy"])write(kind+"/index.html",page(site,null,base,kind));
 write("robots.txt",base?"User-agent: *\nAllow: /\nSitemap: "+base+"/sitemap.xml\n":"User-agent: *\nDisallow: /\n");
 if(base){const urls=["/",...site.tools.map(t=>"/"+t[0]+"/"),"/about/","/privacy/"];write("sitemap.xml",'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>"<url><loc>"+esc(base+u)+"</loc></url>").join("")+"</urlset>");}
 else fs.rmSync(path.join(dir,"sitemap.xml"),{force:true});
 console.log("Built "+site.slug+" at "+dir+(base?" for "+base:" (preview, noindex)"));
}
