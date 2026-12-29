const $=s=>document.querySelector(s), modal=$('dialog'), {PDFDocument:D,degrees,rgb}=PDFLib
const tools=[
['Merge PDF','Combine PDFs into one file.',1,'<!-- @license lucide-static v1.96.0 - ISC --><svg  class="lucide lucide-combine"  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round">  <path d="M14 3a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1" />  <path d="M19 3a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1" />  <path d="m7 15 3 3" />  <path d="m7 21 3-3H5a2 2 0 0 1-2-2v-2" />  <rect x="14" y="14" width="7" height="7" rx="1" />  <rect x="3" y="3" width="7" height="7" rx="1" /></svg>','6746da'],
['Split PDF','Save each page separately.',1,'<!-- @license lucide-static v1.96.0 - ISC --><svg  class="lucide lucide-scissors"  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round">  <circle cx="6" cy="6" r="3" />  <path d="M8.12 8.12 12 12" />  <path d="M20 4 8.12 15.88" />  <circle cx="6" cy="18" r="3" />  <path d="M14.8 14.8 20 20" /></svg>','ed5871'],
['Compress PDF','Reduce the size of a PDF.',3,'<!-- @license lucide-static v1.96.0 - ISC --><svg  class="lucide lucide-minimize-2"  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round">  <path d="m14 10 7-7" />  <path d="M20 10h-6V4" />  <path d="m3 21 7-7" />  <path d="M4 14h6v6" /></svg>','078b78'],
['Images to PDF','Turn JPGs or PNGs into a PDF.',2,'<!-- @license lucide-static v1.96.0 - ISC --><svg  class="lucide lucide-image"  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round">  <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />  <circle cx="9" cy="9" r="2" />  <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /></svg>','dc8318'],
['PDF to JPG','Export pages as JPG images.',2,'<!-- @license lucide-static v1.96.0 - ISC --><svg  class="lucide lucide-file-image"  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round">  <path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" />  <path d="M14 2v5a1 1 0 0 0 1 1h5" />  <circle cx="10" cy="12" r="2" />  <path d="m20 17-1.296-1.296a2.41 2.41 0 0 0-3.408 0L9 22" /></svg>','3478df'],
['Rotate PDF','Turn pages to the right angle.',3,'<!-- @license lucide-static v1.96.0 - ISC --><svg  class="lucide lucide-rotate-cw"  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round">  <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />  <path d="M21 3v5h-5" /></svg>','9650dc'],
['Extract pages','Keep selected pages in order.',1,'<!-- @license lucide-static v1.96.0 - ISC --><svg  class="lucide lucide-files"  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round">  <path d="M15 2h-4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8" />  <path d="M16.706 2.706A2.4 2.4 0 0 0 15 2v5a1 1 0 0 0 1 1h5a2.4 2.4 0 0 0-.706-1.706z" />  <path d="M5 7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 1.732-1" /></svg>','138981'],
['Delete pages','Remove unwanted pages.',1,'<!-- @license lucide-static v1.96.0 - ISC --><svg  class="lucide lucide-trash-2"  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round">  <path d="M10 11v6" />  <path d="M14 11v6" />  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />  <path d="M3 6h18" />  <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>','e54d57'],
['Page numbers','Number pages at the bottom.',3,'<!-- @license lucide-static v1.96.0 - ISC --><svg  class="lucide lucide-list-ordered"  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round">  <path d="M11 5h10" />  <path d="M11 12h10" />  <path d="M11 19h10" />  <path d="M4 4h1v5" />  <path d="M4 9h2" />  <path d="M6.5 20H3.4c0-1 2.6-1.925 2.6-3.5a1.5 1.5 0 0 0-2.6-1.02" /></svg>','4673cc'],
['Watermark','Stamp text across each page.',3,'<!-- @license lucide-static v1.96.0 - ISC --><svg  class="lucide lucide-stamp"  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round">  <path d="M14 13V8.5C14 7 15 7 15 5a3 3 0 0 0-6 0c0 2 1 2 1 3.5V13" />  <path d="M20 15.5a2.5 2.5 0 0 0-2.5-2.5h-11A2.5 2.5 0 0 0 4 15.5V17a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1z" />  <path d="M5 22h14" /></svg>','bb4584'],
['Reorder pages','Change the page sequence.',1,'<!-- @license lucide-static v1.96.0 - ISC --><svg  class="lucide lucide-arrow-down-up"  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round">  <path d="m3 16 4 4 4-4" />  <path d="M7 20V4" />  <path d="m21 8-4-4-4 4" />  <path d="M17 4v16" /></svg>','d87520'],
['PDF to PNG','Save lossless page images.',2,'<!-- @license lucide-static v1.96.0 - ISC --><svg  class="lucide lucide-images"  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round">  <path d="m22 11-1.296-1.296a2.4 2.4 0 0 0-3.408 0L11 16" />  <path d="M4 8a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2" />  <circle cx="13" cy="7" r="1" fill="currentColor" />  <rect x="8" y="2" width="14" height="14" rx="2" /></svg>','6948d1'],
["Word to PDF", "Convert a DOCX document.", 2, "<!-- @license lucide-static v1.96.0 - ISC --><svg  class=\"lucide lucide-file-text\"  xmlns=\"http://www.w3.org/2000/svg\"  width=\"24\"  height=\"24\"  viewBox=\"0 0 24 24\"  fill=\"none\"  stroke=\"currentColor\"  stroke-width=\"2\"  stroke-linecap=\"round\"  stroke-linejoin=\"round\">  <path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\" />  <path d=\"M14 2v5a1 1 0 0 0 1 1h5\" />  <path d=\"M10 9H8\" />  <path d=\"M16 13H8\" />  <path d=\"M16 17H8\" /></svg>", "2765da"],
["PDF to Word", "Save editable text as DOCX.", 2, "<!-- @license lucide-static v1.96.0 - ISC --><svg  class=\"lucide lucide-file-type\"  xmlns=\"http://www.w3.org/2000/svg\"  width=\"24\"  height=\"24\"  viewBox=\"0 0 24 24\"  fill=\"none\"  stroke=\"currentColor\"  stroke-width=\"2\"  stroke-linecap=\"round\"  stroke-linejoin=\"round\">  <path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\" />  <path d=\"M14 2v5a1 1 0 0 0 1 1h5\" />  <path d=\"M11 18h2\" />  <path d=\"M12 12v6\" />  <path d=\"M9 13v-.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 .5.5v.5\" /></svg>", "346fc9"],
["Excel to PDF", "Export XLSX sheets as tables.", 2, "<!-- @license lucide-static v1.96.0 - ISC --><svg  class=\"lucide lucide-file-spreadsheet\"  xmlns=\"http://www.w3.org/2000/svg\"  width=\"24\"  height=\"24\"  viewBox=\"0 0 24 24\"  fill=\"none\"  stroke=\"currentColor\"  stroke-width=\"2\"  stroke-linecap=\"round\"  stroke-linejoin=\"round\">  <path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\" />  <path d=\"M14 2v5a1 1 0 0 0 1 1h5\" />  <path d=\"M8 13h2\" />  <path d=\"M14 13h2\" />  <path d=\"M8 17h2\" />  <path d=\"M14 17h2\" /></svg>", "13865c"],
["Text to PDF", "Turn a TXT file into pages.", 2, "<!-- @license lucide-static v1.96.0 - ISC --><svg  class=\"lucide lucide-type\"  xmlns=\"http://www.w3.org/2000/svg\"  width=\"24\"  height=\"24\"  viewBox=\"0 0 24 24\"  fill=\"none\"  stroke=\"currentColor\"  stroke-width=\"2\"  stroke-linecap=\"round\"  stroke-linejoin=\"round\">  <path d=\"M12 4v16\" />  <path d=\"M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2\" />  <path d=\"M9 20h6\" /></svg>", "9051da"],
["PDF to Text", "Extract text into a TXT file.", 2, "<!-- @license lucide-static v1.96.0 - ISC --><svg  class=\"lucide lucide-letter-text\"  xmlns=\"http://www.w3.org/2000/svg\"  width=\"24\"  height=\"24\"  viewBox=\"0 0 24 24\"  fill=\"none\"  stroke=\"currentColor\"  stroke-width=\"2\"  stroke-linecap=\"round\"  stroke-linejoin=\"round\">  <path d=\"M15 5h6\" />  <path d=\"M15 12h6\" />  <path d=\"M3 19h18\" />  <path d=\"m3 12 3.553-7.724a.5.5 0 0 1 .894 0L11 12\" />  <path d=\"M3.92 10h6.16\" /></svg>", "b86328"]]
const extras=[["Compress Image","Reduce JPG, PNG or WebP to a smaller JPEG.",2,"078b78"],["Resize Image","Resize an image to a maximum edge in pixels.",3,"3478df"],["Image to PNG","Convert an image to PNG.",2,"9650dc"],["Image to JPG","Convert an image to JPEG.",2,"dc8318"],["Image to WebP","Convert an image to WebP.",2,"138981"],["Flatten PDF","Make interactive form fields non-editable.",3,"6746da"],["Remove PDF metadata","Clear common document information fields.",3,"e54d57"]];for(const [name,desc,category,color] of extras)tools.push([name,desc,category,tools[3][3],color]);
formats.push(...Array.from({length:5},()=>['image/jpeg,image/png,image/webp','image','Processed locally. Animated images and metadata are not preserved.']),['.pdf','PDF','Flatten interactive form fields. Keep the original.'],['.pdf','PDF','Clears common document properties, not hidden content or all metadata.']);
Object.assign(outputTypes,{jpg:'image/jpeg',png:'image/png',webp:'image/webp'});
let cat=0,url
function show(){
 $('article').replaceChildren()
 ;[0,1,2,12,13,14,3,4,15,16,11,5,6,7,10,8,9,17,18,19,20,21,22,23].forEach(i=>{
 const [name,desc,c,icon,color]=tools[i]
 if(cat&&cat!==c||!(name+' '+desc).toLowerCase().includes($('#q').value.trim().toLowerCase()))return
 let b=document.createElement('button')
 b.innerHTML='<i style="background:#'+color+'16;color:#'+color+'">'+icon+'</i><!-- @license lucide-static v1.96.0 - ISC --><svg  class="lucide lucide-arrow-up-right"  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round">  <path d="M7 7h10v10" />  <path d="M7 17 17 7" /></svg><strong>'+name+'</strong><p>'+desc+'</p>'
 b.onclick=()=>openTool(i);$('article').append(b)
 })

}
document.querySelectorAll('nav button').forEach((b,i)=>b.onclick=()=>{$('.active').className='';b.className='active';cat=i;show()})
$('#q').oninput=show;show()
$('#close').onclick=()=>modal.close()
modal.onclose=()=>{if(url)URL.revokeObjectURL(url);$('#body').replaceChildren()}
$('#help').onclick=()=>{modal.querySelector('h2').textContent='How it works';$('#body').innerHTML='<p>1. Pick a tool and choose files or drop them into the box.</p><p>2. Adjust the options and run the tool.</p><p>3. Download the result before closing the window.</p><hr><p>Processing uses your browser’s memory. Large files may exceed device limits. Use unencrypted PDFs and keep your originals. Editing may remove signatures, forms or bookmarks.</p>';modal.showModal()}
function openTool(i){
const format=formats[i-12]
const many=i===0||i===3, files=[]
modal.querySelector('h2').textContent=tools[i][0]
$('#body').innerHTML='<form><label class=drop><!-- @license lucide-static v1.96.0 - ISC --><svg  class="lucide lucide-upload"  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round">  <path d="M12 3v12" />  <path d="m17 8-5-5-5 5" />  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /></svg> &nbsp; Choose '+(format?format[1]:i===3?'images':many?'PDFs':'a PDF')+'<input hidden style="display:none" type=file accept="'+(format?format[0]:i===3?'image/jpeg,image/png':'.pdf')+'" '+(many?'multiple':'')+'></label>'+(format?'<p>'+format[2]+'</p>':'')+'<div id=list></div>'+({
17:'<label>JPEG quality<select><option value="0.8">Balanced</option><option value="0.5">Smaller file</option><option value="0.95">High quality</option></select></label>',
18:'<label>Maximum edge (pixels)<input type=number min=1 max=4096 value=1200 required></label>',
2:'<p>Best for scans. Converts pages to images, losing searchable text, links and forms.</p><select><option value="1.6">Balanced</option><option value="1">Smaller file</option><option value="2.2">Higher quality</option></select>',
5:'<select><option value="90">90° clockwise</option><option value="180">180°</option><option value="270">90° counterclockwise</option></select><p>Leave blank for all pages.</p>',
9:'<input required maxlength=60 placeholder="Watermark text" value="DRAFT">',
10:'<p>Enter every page once in the new order.</p>'}[i]||'')+([5,6,7,10].includes(i)?'<input id=pages placeholder="Page numbers, e.g. 3, 1-2" '+(i===5?'':'required')+'>':'')+'<button class=primary disabled>'+tools[i][0]+'</button></form><p role=status id=status></p><div id=result></div>'
modal.showModal()
const f=$('form'),pick=$('[type=file]'),drop=$('.drop'),status=$('#status'),result=$('#result')
function update(){
 result.replaceChildren();status.textContent='';$('#list').replaceChildren()
 files.forEach((file,j)=>{
 let r=document.createElement('div');r.className='row';r.innerHTML='<span></span>';r.firstChild.textContent=file.name+' · '+size(file.size)
 for(let [label,d] of [['↑',-1],['↓',1],['×',0]]){
 if(!files[j+d])continue
 let b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{let x=files.splice(j,1)[0];if(d)files.splice(j+d,0,x);update()};r.append(b)}
 $('#list').append(r)})
 $('.primary').disabled=files.length<(i===0?2:1)
}
function add(a){if(!a.length)return;if(!many)files.length=0;files.push(...(many?a:[a[0]]));pick.value='';update()}
pick.onchange=()=>add([...pick.files]);drop.ondragover=e=>e.preventDefault();drop.ondrop=e=>{e.preventDefault();add([...e.dataTransfer.files])}
f.oninput=()=>result.replaceChildren()
f.onsubmit=async e=>{
 e.preventDefault();f.inert=true;result.replaceChildren();status.textContent='Processing…'
 try{
 let [bytes,ext]=await run(i,files,f.querySelector('select,input:not([type=file])')?.value,$('#pages')?.value,t=>status.textContent=t)
 if(!f.isConnected)return
 const blob=new Blob([bytes],{type:outputTypes[ext]})
 if(url)URL.revokeObjectURL(url)
 let a=document.createElement('a');a.href=url=URL.createObjectURL(blob);a.download='Folio-'+tools[i][0].replaceAll(' ','-')+'.'+ext;a.textContent='Download '+ext.toUpperCase()+' · '+size(blob.size);result.append(a)
 status.textContent=i===2?(blob.size>=files[0].size?'No size reduction. Original file retained.':'Saved '+size(files[0].size-blob.size)):'Your file is ready.'
 }catch(err){status.textContent=err.message.slice(0,200)}finally{f.inert=false}
}
}
function size(n){return n>1048576?(n/1048576).toFixed(2)+' MB':Math.ceil(n/1024)+' KB'}
function range(s,n){
 if(!s?.trim())return Array.from({length:n},(_,j)=>j)
 let arr=[]
 for(let part of s.split(',')){
 let m=part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/),a=+m?.[1],b=+(m?.[2]||a)
 if(!a||a>b||b>n||arr.length+b-a>=n)throw Error('Use non-repeating page numbers from 1 to '+n+'.')
 for(let j=a;j<=b;j++)arr.push(j-1)
 }
 if(new Set(arr).size!==arr.length)throw Error('Each page can appear only once.')
 return arr
}
async function run(i,files,v,s,progress){
 if(i>=17)return runExtra(i,files[0],v)
 if(i>=12)return convertOffice(i,files[0],progress)
 let out=await D.create(),zip=new JSZip(),first=files[0]
 async function copy(doc,ids,target=out){for(let p of await target.copyPages(doc,ids))target.addPage(p)}
 if(i===0||i===3){
 for(let file of files){
 let data=await file.arrayBuffer()
 if(!i){let doc=await D.load(data);await copy(doc,doc.getPageIndices())}
 else{let im=await (new Uint8Array(data)[0]===137?out.embedPng(data):out.embedJpg(data)),{width,height}=im.scale(Math.min(1,842/Math.max(im.width,im.height)));out.addPage([width,height]).drawImage(im,{width,height})}
 }
 }else if([2,4,11].includes(i)){
 const pdf=await import('./pdf.min.mjs');pdf.GlobalWorkerOptions.workerSrc='./pdf.worker.min.mjs'
 let doc=await pdf.getDocument({data:await first.arrayBuffer(),isEvalSupported:false}).promise
 try{for(let j=1;j<=doc.numPages;j++){
 progress('Rendering page '+j+' of '+doc.numPages)
 let page=await doc.getPage(j),base=page.getViewport({scale:1}),viewport=page.getViewport({scale:Math.min(i===2?+v:2,4096/Math.max(base.width,base.height))}),c=document.createElement('canvas')
 c.width=Math.ceil(viewport.width);c.height=Math.ceil(viewport.height)
 await page.render({canvasContext:c.getContext('2d'),viewport}).promise
 let data=await (await new Promise(resolve=>c.toBlob(resolve,i===11?'image/png':'image/jpeg',i===2?(v==='1'?.5:v==='1.6'?.72:.86):.94))).arrayBuffer()
 if(i===2)out.addPage([base.width,base.height]).drawImage(await out.embedJpg(data),{width:base.width,height:base.height})
 else zip.file('page-'+j.toString().padStart(4,'0')+(i===11?'.png':'.jpg'),data)
 c.width=0;page.cleanup()
 }}finally{await doc.destroy()}
 }else{
 let doc=await D.load(await first.arrayBuffer()),n=doc.getPageCount(),ids=range(s,n)
 if(i===1){for(let j of ids){let part=await D.create();await copy(doc,[j],part);zip.file('page-'+String(j+1).padStart(4,'0')+'.pdf',await part.save())}}
 else if([6,7,10].includes(i)){
 if(i===10&&ids.length!==n)throw Error('Include all '+n+' pages.')
 if(i===7)ids=doc.getPageIndices().filter(j=>!ids.includes(j))
 if(!ids.length)throw Error('Keep at least one page.')
 await copy(doc,ids)
 }else{
 out=doc;let font=await out.embedFont('Helvetica')
 for(let j of ids){let p=out.getPage(j),{width,height}=p.getSize()
 if(i===5)p.setRotation(degrees((p.getRotation().angle+Number(v))%360))
 else{let t=i===8?String(j+1):v.trim();if(!t)throw Error('Enter watermark text.')
 let size=i===8?12:Math.min(64,width*.8/font.widthOfTextAtSize(t,1))
 p.drawText(t,{font,size,x:(width-font.widthOfTextAtSize(t,size))/2,y:i===8?16:height/2,opacity:i===8?1:.3,color:rgb(.18,.17,.35)})}
 }
 }
 }
 if([1,4,11].includes(i))return [await zip.generateAsync({type:'uint8array'}),'zip']
 let data=await out.save();return [i===2&&data.length>=first.size?first:data,'pdf']
}

async function runExtra(i,file,v){
 if(i>=22){
  const doc=await D.load(await file.arrayBuffer(),{updateMetadata:false});
  if(i===22)doc.getForm().flatten();
  else{doc.setTitle('');doc.setAuthor('');doc.setSubject('');doc.setKeywords([]);doc.setCreator('');doc.setProducer('');const info=doc.getInfoDict?.();if(info){for(const key of ['CreationDate','ModDate'])info.delete(PDFLib.PDFName.of(key));}}
  return [await doc.save(),'pdf'];
 }
 if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Choose a JPG, PNG or WebP image.');
 if(file.size>30*1024*1024)throw Error('Choose an image under 30 MB.');
 const image=await createImageBitmap(file);
 const c=document.createElement('canvas');
 try{
 const max=i===18?Number(v):4096;
 if(!Number.isInteger(max)||max<1||max>4096)throw Error('Enter a maximum edge from 1 to 4096.');
 if(i!==18&&Math.max(image.width,image.height)>4096)throw Error('Resize the image to 4096 pixels or less first.');
 const scale=Math.min(1,max/Math.max(image.width,image.height));
 c.width=Math.max(1,Math.round(image.width*scale));c.height=Math.max(1,Math.round(image.height*scale));
 const ext=i===19||i===18?'png':i===21?'webp':'jpg',mime=outputTypes[ext],ctx=c.getContext('2d');
 if(ext==='jpg'){ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);}
 ctx.drawImage(image,0,0,c.width,c.height);
 const blob=await new Promise(resolve=>c.toBlob(resolve,mime,i===17?Number(v):0.9));
 if(!blob||blob.type!==mime)throw Error('This browser does not support the selected output format.');
 return [blob,ext];
 }finally{image.close();c.width=0;c.height=0;}
}
