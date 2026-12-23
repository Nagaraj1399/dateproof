'use strict';
let session=0;
$('modal').addEventListener('close',()=>session++);
$('add').onclick=()=>{
 const active=++session;
 dialog(t('Add a notice','அறிவிப்பைச் சேர்க்கவும்'),
 '<p>'+t('Copy the closing date from the latest notice. For a PDF, read one page and confirm the correct column.','புதிய அறிவிப்பின் கடைசி தேதியை உள்ளிடவும். PDF பக்கத்தில் சரியான நிரலைத் தேர்வு செய்யவும்.')+'</p>'+
 '<label>'+t('Event and year','நிகழ்வும் ஆண்டும்')+'<input id="event" maxlength="70" placeholder="Campus drive 2027"></label>'+
 '<label>'+t('Source link (optional, HTTPS)','மூல இணைப்பு (விருப்பம்)')+'<input type="url" id="url" maxlength="500" placeholder="https://…"></label>'+
 '<details id="extract"><summary>'+t('Read a PDF or paste notice text','PDF அல்லது அறிவிப்பு உரை')+'</summary>'+
 '<input id="file" type="file" accept="application/pdf"><div class="row"><label>'+t('Page','பக்கம்')+' <input type="number" min="1" max="1000" value="1" style="width:76px" id="page"></label><button id="read">'+t('Read page','பக்கத்தைப் படி')+'</button></div><p id="status" role="status"></p><textarea id="raw" maxlength="40000" placeholder="Paste the notice here"></textarea><div id="suggestions" class="chips"></div></details>'+
 '<div class="label">'+t('Task and confirmed closing date','செயலும் உறுதி செய்த கடைசி தேதியும்')+'</div><div id="rows"></div><button id="plus" class="bare">'+t('＋ Another task','＋ மேலும் சேர்க்க')+'</button><p class="fine">'+t('Check every date yourself. OCR may mix table columns. The source link and event name will appear in shared text.','ஒவ்வொரு தேதியையும் சரிபார்க்கவும். OCR-ல் பிழை இருக்கலாம். நிகழ்வு மற்றும் இணைப்பு பகிரப்படும்.')+'</p><p id="error" role="alert"></p><button class="primary" id="confirm">'+t('I checked these dates · Use notice','சரிபார்த்தேன் · பயன்படுத்தவும்')+'</button>');
 let target;
 function addRow(){
  const area=$('rows'),n=area.children.length;if(n>=Object.keys(labels).length)return;
  const div=document.createElement('div');div.className='row';div.style.marginBottom='8px';
  div.innerHTML='<select aria-label="Task">'+Object.keys(labels).map(k=>'<option value="'+k+'">'+label(k)+'</option>').join('')+'</select><input aria-label="Closing date" type="date" min="1900-01-01" max="9999-12-31"><button aria-label="Remove task">×</button>';
  div.firstChild.selectedIndex=n;
  target=div.querySelector('input');target.onfocus=e=>target=e.target;
  div.lastChild.onclick=()=>{if(area.children.length>1){div.remove();target=area.querySelector('input')}};
  area.append(div);
 }
 addRow();$('plus').onclick=addRow;
 function detect(){
  const unique=[...new Set(dates($('raw').value).filter(d=>d.valid&&!d.iso.includes('?')).map(d=>d.iso))];
  $('suggestions').replaceChildren();
  txt('status',unique.length?t('Select a date for the active row. Verify its task.','தேதியைத் தேர்வு செய்து செயலைச் சரிபார்க்கவும்.'):t('No full dates detected. Enter the date manually.','முழுத் தேதி கிடைக்கவில்லை. நீங்களே உள்ளிடவும்.'));
  for(const iso of unique.slice(0,40)){
    const b=document.createElement('button');b.textContent=date(iso);b.onclick=()=>{target.value=iso;target.focus()};$('suggestions').append(b)
  }
 }
 $('raw').oninput=detect;
 $('read').onclick=async()=>{
  const f=$('file').files[0],p=+$('page').value;
  if(!f||f.size>12*1024*1024||!Number.isInteger(p)||p<1)return txt('status',t('Choose a PDF under 12 MB and a valid page.','12 MB-க்கு உட்பட்ட PDF மற்றும் சரியான பக்கம் தேவை.'));
  if(location.protocol==='file:')return txt('status',t('Open the hosted app for PDF reading, or paste text here.','PDF வாசிக்க இணையப் பதிப்பைத் திறக்கவும் அல்லது உரையை ஒட்டவும்.'));
  $('read').disabled=true;$('raw').value='';$('suggestions').replaceChildren();
  const status=s=>{if(active===session)txt('status',s)};
  let pdf,worker;
  try{
   status(t('Reading PDF…','வாசிக்கிறது…'));
   const lib=await import('./vendor/pdf.min.mjs');lib.GlobalWorkerOptions.workerSrc='./vendor/pdf.worker.min.mjs';
   pdf=await lib.getDocument({data:await f.arrayBuffer(),isEvalSupported:false,maxImageSize:24000000}).promise;
   if(p>pdf.numPages)throw Error('Page outside PDF');
   const page=await pdf.getPage(p);
   let text=(await page.getTextContent()).items.map(x=>(x.str||'')+(x.hasEOL?'\n':' ')).join('');
   if(text.trim().length<35&&active===session){
    status(t('Reading scan with English OCR…','ஆங்கில எழுத்துகளைப் படிக்கிறது…'));
    const base=page.getViewport({scale:1}),viewport=page.getViewport({scale:Math.min(3,2500/Math.max(base.width,base.height))});
    const c=document.createElement('canvas');c.width=viewport.width;c.height=viewport.height;
    await page.render({canvasContext:c.getContext('2d'),viewport}).promise;
    const path=new URL('vendor/',document.baseURI).href;
    worker=await Tesseract.createWorker('eng',1,{workerPath:path+'worker.min.js',corePath:path+'tesseract-core-lstm.wasm.js',langPath:path,workerBlobURL:false,logger:m=>{if(m.status==='recognizing text')status('OCR · '+Math.round(m.progress*100)+'%')}});
    text=(await worker.recognize(c)).data.text;
   }
   if(active===session){$('raw').value=text.slice(0,40000);detect()}
  }catch(e){status(t('Unable to read this page. Check the PDF and page number, or paste text.','பக்கத்தைப் படிக்கவில்லை. பக்க எண்ணைச் சரிபார்க்கவும் அல்லது உரையை ஒட்டவும்.'))}
  finally{if(active===session)$('read').disabled=false;await worker?.terminate();await pdf?.destroy()}
 };
 $('confirm').onclick=()=>{
  const title=$('event').value.trim(),url=$('url').value.trim();
  const rows=[...$('rows').children].map(div=>({task:div.firstChild.value,date:div.querySelector('input').value}));
  if(!title||rows.some(r=>!/^\d{4}-\d\d-\d\d$/.test(r.date)||+r.date.slice(0,4)<1900)||new Set(rows.map(r=>r.task)).size!==rows.length)return txt('error',t('Enter a name, distinct tasks and a date for each.','பெயர், வெவ்வேறு செயல்கள் மற்றும் தேதிகள் தேவை.'));
  if(url){try{const u=new URL(url);if(u.protocol!=='https:'||u.username||u.password)throw Error()}catch{return txt('error',t('Use a public HTTPS address.','HTTPS இணைப்பு தேவை.'))}}
  const today=new Date().toISOString().slice(0,10);
  source={id:'custom',title,url,author:'Manually reviewed',rows,archive:rows.every(r=>r.date<today)};
  sources[2]=source;options();$('modal').close();$('claim').value='';$('claim').oninput();$('claim').focus();
 };
};
