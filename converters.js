// Local conversions. Parse Office data as XML and never render document HTML or open external links.
const formats = [
 ['.docx','Word document','For DOCX files. Basic text, headings, tables and inline JPG/PNG images. Layouts, fonts and page breaks can change. Headers, footers and floating objects are omitted.'],
 ['.pdf','PDF','Export selectable text to an editable DOCX. Images and original layout are omitted. Scans need OCR.'],
 ['.xlsx','spreadsheet','Export visible XLSX worksheets as tables with stored values. Dates may appear as numbers. Formulas are not recalculated. Charts and cell styles are omitted.'],
 ['.txt','text file','Convert UTF-8 plain text to an A4 PDF with automatic line wrapping.'],
 ['.pdf','PDF','Export selectable text as UTF-8. Scanned pages need OCR.']
]
const outputTypes={pdf:'application/pdf',zip:'application/zip',txt:'text/plain;charset=utf-8',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}
async function convertOffice(i,file,progress){
 const ext=formats[i-12][0]
 if(!file.name.toLowerCase().endsWith(ext))throw Error('Choose a '+ext+' file.')
 if(i===13||i===16)return extractText(file,i===13,progress)
 if(file.size>25*1024*1024)throw Error('Choose a document under 25 MB.')
 const pdf=await PDFLib.PDFDocument.create()
 const [W,H]=i===14?[842,595]:[595,842], margin=42, body=W-2*margin
 const fonts=await Promise.all(['Helvetica','Helvetica-Bold','Helvetica-Oblique','Helvetica-BoldOblique'].map(n=>pdf.embedFont(n)))
 let page,y,hasContent=false
 function next(){
  if(pdf.getPageCount()>=300)throw Error('Split the document into smaller files (300 pages maximum).')
  page=pdf.addPage([W,H]);y=H-margin
 }
 function space(h){if(!page||y-h<margin)next()}
 const ctx=document.createElement('canvas').getContext('2d')
 function measure(t,size,style){
  try{return fonts[style].widthOfTextAtSize(t,size)}
  catch{ctx.font=((style&2)?'italic ':'')+((style&1)?'bold ':'')+size+'px sans-serif';return ctx.measureText(t).width}
 }
 async function draw(t,x,top,size,style=0){
  if(!t.trim())return
  hasContent=true
  try{page.drawText(t,{x,y:top-size,size,font:fonts[style]})}
  catch{
   // Browser fonts cover scripts outside the built-in PDF fonts.
   const w=Math.ceil(measure(t,size,style))+3,h=Math.ceil(size*1.6)
   const c=document.createElement('canvas');c.width=w*2;c.height=h*2
   const g=c.getContext('2d');g.scale(2,2);g.font=ctx.font;g.fillText(t,0,size)
   page.drawImage(await pdf.embedPng(c.toDataURL()),{x,y:top-h,width:w,height:h})
  }
 }
 const clean=t=>t.replace(/\t/g,'    ').replace(/[\x00-\x09\x0b-\x1f]/g,'')
 function wrap(text,width,size,style=0){
  const lines=[]
  for(const part of clean(text).split('\n')){
   let line='',used=0
   for(const word of part.match(/\s+|\S+/gu)||[]){
    const n=measure(word,size,style)
    if(used+n>width&&line){lines.push(line);line='';used=0;if(!word.trim())continue}
    if(n<=width){line+=word;used+=n;continue}
    for(const ch of word){
     const cw=measure(ch,size,style)
     if(used+cw>width){lines.push(line);line='';used=0}
     line+=ch;used+=cw
    }
   }
   lines.push(line)
  }
  return lines
 }
 async function paragraph(t,size=11,style=0,align='left',gap=5){
  for(const line of wrap(t,body,size,style)){
   space(size*1.4)
   const free=body-measure(line,size,style)
   await draw(line,margin+(align==='center'?free/2:align==='right'?free:0),y,size,style)
   y-=size*1.4
  }
  y-=gap
 }
 async function table(rows){
  const count=rows.reduce((n,row)=>Math.max(n,row.length),0)
  if(!count)return
  if(count>60)throw Error('Select a smaller table with up to 60 columns.')
  for(let start=0;start<count;start+=8){
   const cols=Math.min(8,count-start),width=body/cols
   if(count>8)await paragraph('Columns '+(start+1)+' to '+(start+cols),10,1)
   for(let r=0;r<rows.length;r++){
    const style=r===0?1:0
    const cells=Array.from({length:cols},(_,j)=>wrap(rows[r][start+j]||'',width-10,9,style))
    let total=Math.max(...cells.map(a=>a.length))
    for(let offset=0;offset<total;){
     let n=Math.min(total-offset,Math.floor((H-2*margin-8)/13)),h=n*13+8
     space(h)
     for(let j=0;j<cols;j++){
      const x=margin+j*width
      page.drawRectangle({x,y:y-h,width,height:h,borderWidth:0.5,borderColor:PDFLib.rgb(.75,.76,.82),color:style?PDFLib.rgb(.92,.93,1):PDFLib.rgb(1,1,1)})
      for(let l=0;l<n;l++)await draw(cells[j][offset+l]||'',x+5,y-4-l*13,9,style)
     }
     y-=h;offset+=n
    }
   }
   y-=10
  }
 }
 if(i===15){
  if(file.size>500000)throw Error('Choose a text file under 500 KB.')
  await paragraph(await file.text())
 }else{
  let zip
  try{zip=await JSZip.loadAsync(file)}catch{throw Error('Use an unencrypted '+ext+' file saved in modern Office format.')}
  let remaining=50*1024*1024
  async function read(path,type='string'){
   const entry=zip.file(path)
   if(!entry)return null
   remaining-=entry._data.uncompressedSize
   if(remaining<0)throw Error('Document is too large to unpack.')
   return entry.async(type)
  }
  const all=(e,n)=>Array.from(e?.getElementsByTagNameNS('*',n)||[])
  const one=(e,n)=>e?.getElementsByTagNameNS('*',n)[0]
  const attr=(e,n)=>Array.from(e?.attributes||[]).find(a=>a.localName===n)?.value
  const val=(e,n)=>attr(one(e,n),'val')
  const text=e=>all(e,'t').map(t=>t.textContent).join('')
  async function xml(path){
   const s=await read(path)
   if(!s)return null
   if(/<!DOCTYPE/i.test(s))throw Error('Unsupported XML declaration.')
   const root=new DOMParser().parseFromString(s,'application/xml')
   if(one(root,'parsererror'))throw Error('This document contains invalid XML.')
   return root
  }
  const dir=i===12?'word':'xl',base=i===12?'document':'workbook'
  const rels=await xml(dir+'/_rels/'+base+'.xml.rels')
  const paths=new Map()
  for(const rel of all(rels,'Relationship')){
   let target=attr(rel,'Target')||''
   if(attr(rel,'TargetMode')==='External'||target.includes('..'))continue
   paths.set(attr(rel,'Id'),target.startsWith('/')?target.slice(1):dir+'/'+target)
  }
  const root=await xml(dir+'/'+base+'.xml')
  if(!root)throw Error('No readable '+base+' found.')
  if(i===12){
   for(const block of one(root,'body').children){
    if(block.localName==='tbl'){
     await table(all(block,'tr').map(row=>all(row,'tc').map(cell=>all(cell,'p').map(text).join('\n'))))
     continue
    }
    if(block.localName!=='p')continue
    const kind=val(block,'pStyle')||'',heading=/^(Title|Heading)/i.test(kind)
    const size=heading?(/^(Title|Heading1)$/i.test(kind)?21:15):Math.min(36,Math.max(8,Number(val(block,'sz'))/2||11))
    const runs=all(block,'r').filter(r=>text(r).trim())
    const enabled=n=>runs.length&&runs.every(r=>one(r,n)&&!['0','false','off'].includes(val(r,n)))
    const style=(heading||enabled('b')?1:0)+(enabled('i')?2:0)
    const align=val(block,'jc')
    let t=one(block,'numPr')?'• ':''
    async function flush(){if(t){await paragraph(t,size,style,align);t=''}}
    if(one(block,'pageBreakBefore')&&page)next()
    for(const el of block.getElementsByTagName('*')){
     if(el.parentElement?.localName==='r' && one(el.parentElement,'vanish'))continue
     if(el.localName==='t')t+=el.textContent
     if(el.localName==='tab')t+='    '
     if(el.localName==='br'){if(attr(el,'type')==='page'){await flush();next()}else t+='\n'}
     if(el.localName==='inline'){
      const path=paths.get(attr(one(el,'blip'),'embed'))
      if(!path||!/^word\/media\/.+\.(png|jpe?g)$/i.test(path))continue
      await flush()
      const bytes=await read(path,'uint8array')
      if(!bytes)continue
      const im=await (/png$/i.test(path)?pdf.embedPng(bytes):pdf.embedJpg(bytes))
      const w=Number(attr(one(el,'extent'),'cx'))/12700||im.width
      const dim=im.scale(Math.min(w/im.width,body/im.width,(H-2*margin)/im.height))
      space(dim.height);y-=dim.height
      page.drawImage(im,{x:margin+(align==='center'?(body-dim.width)/2:0),y,...dim})
      hasContent=true;y-=6
     }
    }
    await flush()
   }
  }else{
   const strings=all(await xml('xl/sharedStrings.xml'),'si').map(text)
   for(const sheet of all(root,'sheet')){
    if(['hidden','veryHidden'].includes(attr(sheet,'state')))continue
    const path=paths.get(attr(sheet,'id'))
    if(!path)continue
    const rows=[],sheetXml=await xml(path)
    const hidden=el=>['1','true'].includes(attr(el,'hidden'))
    const hiddenCols=new Set()
    for(const col of all(sheetXml,'col').filter(hidden)){
     for(let n=Math.max(1,+attr(col,'min'));n<=Math.min(16384,+attr(col,'max'));n++)hiddenCols.add(n-1)
    }
    for(const row of all(sheetXml,'row')){
     if(hidden(row))continue
     const values=[]
     for(const cell of all(row,'c')){
      const type=attr(cell,'t'),value=one(cell,'v')?.textContent||''
      const result=type==='s'?strings[+value]:type==='inlineStr'?text(cell):type==='b'?(value==='1'?'TRUE':'FALSE'):value
      if(!result)continue
      const letters=attr(cell,'r')?.match(/^[A-Z]+/)?.[0]
      const col=letters?[...letters].reduce((n,c)=>26*n+c.charCodeAt(0)-64,0)-1:values.length
      if(hiddenCols.has(col))continue
      if(col>=60)throw Error('Use a sheet with data in the first 60 columns.')
      values[col]=result
     }
     if(values.length)rows.push(Array.from(values).filter((_,index)=>!hiddenCols.has(index)))
    }
    if(rows.length){next();await paragraph(attr(sheet,'name')||'Sheet',16,1);await table(rows)}
   }
  }
 }
 if(!hasContent)throw Error('No supported content found in this file.')
 return [await pdf.save(),'pdf']
}

async function extractText(file,word,progress){
 const pdf=await import('./pdf.min.mjs')
 pdf.GlobalWorkerOptions.workerSrc='./pdf.worker.min.mjs'
 const doc=await pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise
 const pages=[]
 try{
  for(let p=1;p<=doc.numPages;p++){
   progress('Reading page '+p+' of '+doc.numPages)
   const page=await doc.getPage(p),content=await page.getTextContent()
   let line='',last,lines=[]
   for(const item of content.items){
    if(typeof item.str!=='string')continue
    if(last&&Math.abs(item.transform[5]-last.transform[5])>Math.max(3,item.height*.55)){lines.push(line);line=''}
    if(line&&last&&item.transform[4]-last.transform[4]-last.width>2)line+=' '
    line+=item.str
    if(item.hasEOL){lines.push(line);line=''}
    last=item
   }
   pages.push([...lines,line].join('\n').trim());page.cleanup()
  }
 }finally{await doc.destroy()}
 if(!pages.some(Boolean))throw Error('No selectable text found. Scanned documents require OCR.')
 if(!word)return [pages.join('\n\n'),'txt']
 const zip=new JSZip()
 const escape=s=>s.replace(/[\x00-\x08\x0b-\x1f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const paragraphs=pages.map(page=>page.split('\n').map(t=>'<w:p><w:r><w:t xml:space="preserve">'+escape(t)+'</w:t></w:r></w:p>').join('')).join('<w:p><w:r><w:br w:type="page"/></w:r></w:p>')
 zip.file('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>')
 zip.file('_rels/.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')
 zip.file('word/document.xml','<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+paragraphs+'<w:sectPr/></w:body></w:document>')
 return [await zip.generateAsync({type:'uint8array',compression:'DEFLATE'}),'docx']
}
