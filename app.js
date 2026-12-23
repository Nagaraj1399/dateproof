'use strict';
const $=id=>document.getElementById(id);
const {sources,check,dates,fmt,labels}=DP;
let ta=false,source=sources[0],answer,dirty=false;
const t=(a,b)=>ta?b:a;
const label=k=>labels[k][+ta];
const date=iso=>fmt(iso,ta);
const escapeHTML=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function txt(id,value){$(id).textContent=value}
function noticeLink(){
 const v=escapeHTML(source.title)+' · '+escapeHTML(source.author);
 return source.url?'<a target="_blank" rel="noopener noreferrer" href="'+escapeHTML(source.url)+'">'+v+' ↗</a>':'<strong>'+v+'</strong>';
}
function options(){
 $('source').innerHTML=sources.map(s=>'<option value="'+s.id+'">'+escapeHTML(s.title)+(s.archive?t('  ·  Archive','  ·  பழைய அறிவிப்பு'):'')+'</option>').join('');
 $('source').value=source.id;
 txt('issuer',source.author);
 $('examples').replaceChildren();
 const names=source.id==='nchm'?[['Old date','பழைய தேதி'],['Correct time','சரியான நேரம்'],['24-hour','24 மணி'],['Wrong time','தவறான நேரம்']]:source.id==='cuet'?[['Old date','பழைய தேதி'],['Matching date','சரியான தேதி'],['Unclear','தெளிவில்லை'],['Swapped','மாற்றிய தேதி']]:[['தமிழ்','தமிழ்'],['Registration','பதிவு'],['Unclear','தெளிவில்லை'],['Submission','சமர்ப்பிப்பு']];
 if(source.examples)[1,2,3,0].forEach((n,i)=>{
   const b=document.createElement('button');b.textContent=t(...names[i]);b.onclick=()=>{$('claim').value=source.examples[n];run()};$('examples').append(b)
 });
}
function language(value){
 ta=value;document.documentElement.lang=ta?'ta':'en';
 $('en').setAttribute('aria-pressed',!ta);$('ta').setAttribute('aria-pressed',ta);
 $('title').innerHTML=t('Check before you <em>forward.</em>','பகிரும் முன் தேதியைச் சரிபாருங்கள்.');
 txt('sub',t('Compare a student deadline with its source notice. Get a correction you can share.','செய்தியில் உள்ள கடைசி தேதியை அறிவிப்புடன் ஒப்பிட்டு, திருத்தத்தைப் பகிருங்கள்.'));
 txt('help',t('How it works','வழிகாட்டி'));txt('sourceLabel',t('Source notice','மூல அறிவிப்பு'));
 txt('add',t('＋ Add notice','＋ அறிவிப்பு சேர்க்க'));txt('review',t('View dates ↗','தேதிகள் ↗'));
 txt('claimLabel',t('Forwarded message','பகிரப்பட்ட செய்தி'));txt('clear',t('Clear','அழி'));
 $('claim').placeholder=t('Paste one task and date, including the year','ஒரு செயலும் ஆண்டுடன் கூடிய தேதியும் தேவை');
 txt('check',t('Check deadline  →','தேதியைச் சரிபார்  →'));
 txt('privacy',t('Your message and files stay in this browser.','செய்தியும் கோப்புகளும் இந்த உலாவியிலேயே இருக்கும்.'));
 txt('feedback',t('Report a missed case ↗','பிழையைத் தெரிவிக்க ↗'));
 txt('question',t('Was the result clear?','முடிவு தெளிவாக இருந்ததா?'));
 txt('survey',t('Give feedback · 1 min ↗','கருத்து தெரிவிக்க · 1 நிமிடம் ↗'));
 txt('research',t('Research (PDF) ↗','ஆய்வு (PDF) ↗'));
 txt('batch',t('Check in bulk','பல செய்திகள்'));
 options();render();
}
function run(scroll=true){
 answer=check($('claim').value.trim(),source);dirty=false;render();
 if(scroll&&matchMedia('(max-width:850px)').matches)$('result').focus();
}
function render(){
 const {kind,row,observed,other,hint,claimedTime}=dirty?{kind:'dirty'}:answer;
 const swap=kind==='swap',ok=kind==='match',bad=['swap','old','wrong','clock'].includes(kind);
 const info={
 clock:[t('Same day, wrong time.','ஒரே நாள், நேரம் தவறு.'),kind==='clock'?t('On '+date(row.date)+', '+label(row.task).toLowerCase()+' closes at '+row.time+'. '+(other?claimedTime+' belongs to '+label(other.task).toLowerCase()+'.':''),date(row.date)+' அன்று '+label(row.task)+' முடியும் நேரம் '+row.time+'. '+(other?claimedTime+' என்பது '+label(other.task)+' நேரம்.':'')):''],
 dirty:[t('Ready to check','சரிபார்க்கத் தயார்'),t('Enter one deadline, then select Check deadline.','ஒரு தேதியை உள்ளிட்டு சரிபார்க்கவும்.')],
 swap:[t('Right date, wrong task.','தேதி சரி, செயல் தவறு.'),swap?t(date(observed)+' is for '+label(other.task).toLowerCase()+'. The '+label(row.task).toLowerCase()+' deadline is '+date(row.date)+'.',date(observed)+' என்பது '+label(other.task)+' தேதியாகும். '+label(row.task)+' கடைசி தேதி '+date(row.date)+'.'):''],
 old:[t('This date was revised.','இந்தத் தேதி மாற்றப்பட்டது.'),t('The message uses the previous deadline. The revised column gives a different date.','செய்தியில் பழைய தேதி உள்ளது. திருத்தப்பட்ட தேதியைப் பார்க்கவும்.')],
 wrong:[t('The dates differ.','தேதிகள் வேறுபடுகின்றன.'),t('The selected notice lists a different deadline for this task. Check for a newer notice.','தேர்ந்தெடுத்த அறிவிப்பில் வேறு தேதி உள்ளது. புதிய அறிவிப்பு உள்ளதா பார்க்கவும்.')],
 match:[claimedTime?t('Date and time match.','தேதியும் நேரமும் சரி.'):t('The dates match.','தேதிகள் பொருந்துகின்றன.'),t('This task and day agree with the selected notice. Check the source for later updates.','தேர்ந்தெடுத்த அறிவிப்புடன் இந்தத் தேதி பொருந்துகிறது. புதிய அறிவிப்பையும் சரிபார்க்கவும்.')],
 scope:[t('Check the source.','அறிவிப்பைச் சரிபார்க்கவும்.'),t('This message appears to name a different event. Choose the correct notice.','செய்தி வேறு நிகழ்வைக் குறிப்பிடுகிறது. சரியான அறிவிப்பைத் தேர்ந்தெடுக்கவும்.')],
 task:[t('Which deadline?','எந்தக் கடைசி தேதி?'),(hint?t('Did you mean ','நீங்கள் குறிப்பிட்டது ')+label(hint)+'? ':'')+t('Specify a single task from the notice. A date alone can mislead.','அறிவிப்பில் உள்ள ஒரு செயலை மட்டும் குறிப்பிடவும். தேதி மட்டும் போதாது.')],
 missing:[t('Include a full date.','முழுத் தேதியைச் சேர்க்கவும்.'),t('Use a day, month and year. Relative dates like tomorrow are ambiguous in a forward.','நாள், மாதம், ஆண்டு தேவை. நாளை போன்ற சொற்களைக் கொண்டு உறுதி செய்ய முடியாது.')],
 year:[t('Check the year.','ஆண்டைச் சரிபார்க்கவும்.'),t('Check that the full date belongs to the selected notice. Choose the correct year before sharing.','தேதியில் ஆண்டைச் சேர்க்கவும். பகிரும் முன் அதே ஆண்டுக்கான அறிவிப்பைத் தேர்வு செய்யவும்.')],
 zone:[t('Check the time zone.','நேர மண்டலத்தைச் சரிபார்க்கவும்.'),t('This checker uses India Standard Time (IST). Verify the time and calendar day with the issuer.','இங்கு இந்திய நேரம் மட்டுமே ஒப்பிடப்படும். தேதியையும் நேரத்தையும் மூல அறிவிப்பில் உறுதிப்படுத்தவும்.')],
 time:[t('Check the time separately.','நேரத்தைத் தனியே சரிபார்க்கவும்.'),t('The day matches. Extra numbers or time details need manual review.','தேதி பொருந்துகிறது. நேரம் அல்லது கூடுதல் எண்களைத் தனியே பார்க்கவும்.')],
 unclear:[t('Confirm the deadline first.','கடைசித் தேதியை உறுதி செய்யவும்.'),t('A denial, change or date range can be misleading. Check the latest notice for one confirmed closing date.','மறுப்பு, தேதி மாற்றம் அல்லது பல தேதிகள் இருக்கலாம். சமீபத்திய அறிவிப்பில் சரியான கடைசித் தேதியை உறுதி செய்யவும்.')]
 }[kind];
 let html='<div class="line"><span class="tag '+(ok?'good':bad?'':'neutral')+'"><span class="dot">'+(ok?'✓':bad?'!':'?')+'</span>'+(bad?t('Needs correction','திருத்தம் தேவை'):ok?t('Date match','பொருந்துகிறது'):t('Review needed','சரிபார்க்கவும்'))+'</span><span class="fine">'+(row?label(row.task):'')+'</span></div><h2>'+info[0]+'</h2><p>'+info[1]+'</p>';
 if(ok||bad)html+='<div class="compare"><div class="'+(bad?'before':'')+'"><span>'+t('In the message','செய்தியில்')+'</span><b>'+(claimedTime||date(observed))+'</b></div><i>'+(ok?'=':'→')+'</i><div><span>'+t('In the notice','அறிவிப்பில்')+'</span><b>'+(claimedTime?row.time:date(row.date))+'</b></div></div>';
 else html+='<div class="tip">'+source.rows.map(r=>label(r.task)+' · '+date(r.date)+(r.time?' · '+r.time:'')).join('<br>')+'</div>';
 html+='<div class="evidence">'+noticeLink()+'<span class="fine">'+(row?.time&&!claimedTime&&ok?row.time+' · ':'')+(source.archive?t('Historical example. These dates have passed.','பழைய உதாரணம். காலக்கெடு முடிந்தது.'):source.id==='custom'?t('User-entered schedule. Verify the original.','பயனர் சேர்த்த தகவல். மூலத்தைப் பார்க்கவும்.'):t('Snapshot only. Check the organizer for updates.','புதிய தகவலுக்கு ஒருங்கிணைப்பாளரை அணுகவும்.'))+'</span></div>';
 html+='<div class="actions"><button id="evidence">'+t('See evidence','ஆதாரம்')+'</button>'+(ok||bad?'<button id="share" class="primary">'+(ok?t('Share date','தேதியைப் பகிர்'):t('Share correction','திருத்தம் பகிர்'))+' ↗</button>':'')+'</div>';
 $('result').innerHTML=html;$('evidence').onclick=review;
 if($('share'))$('share').onclick=share;
}
function dialog(title,html){txt('modalTitle',title);$('body').innerHTML=html;$('modal').showModal()}
function review(){
 const prev=source.rows.some(r=>r.previous);
 dialog(t('Source evidence','மூல ஆதாரம்'),noticeLink()+'<table><thead><tr><th>'+t('Task','செயல்')+'</th>'+(prev?'<th>'+t('Previous','பழையது')+'</th>':'')+'<th>'+t('Deadline','கடைசி தேதி')+'</th></tr></thead><tbody>'+source.rows.map(r=>'<tr><td>'+label(r.task)+'</td>'+(prev?'<td>'+(r.previous?date(r.previous):'—')+'</td>':'')+'<td>'+date(r.date)+(r.time?'<br><small>'+r.time+'</small>':'')+'</td></tr>').join('')+'</tbody></table><p>'+t('Times use IST. Only explicit AM/PM times are compared when available. Confirm the event, year and latest notice with the issuer.','நேரம் இந்திய நேரப்படி. AM/PM கொடுத்தால் மட்டுமே நேரம் ஒப்பிடப்படும். நிகழ்வு, ஆண்டு, புதிய அறிவிப்பை மூலத்தில் சரிபார்க்கவும்.')+'</p>'+(source.prior?'<p><a href="'+source.prior+'" target="_blank" rel="noopener">'+t('Earlier notice · 15 Jan 2026 ↗','முந்தைய அறிவிப்பு · 15 ஜனவரி 2026 ↗')+'</a></p><p>'+t('Applications moved from 25 Jan to 25 Mar, then to 1 Apr. The fee deadline is later on that same day.','விண்ணப்ப தேதி ஜனவரி 25, மார்ச் 25, பின்னர் ஏப்ரல் 1 என மாறியது. அதே நாளில் கட்டணம் செலுத்த அதிக நேரம் இருந்தது.')+'</p>':'')+(source.id==='cuet'?'<p class="fine">'+t('Transcribed from the revised schedule on page 1. Corrections opened 26 Mar and closed 28 Mar.','பக்கம் 1-ல் உள்ள திருத்தப்பட்ட அட்டவணை. திருத்தம் மார்ச் 26 முதல் 28 வரை.')+'</p>':''));
}
function share(){
 const list=[answer.row,...(answer.other?[answer.other]:[])];
 const message=(source.archive?t('[Archive • dates have passed]','[பழைய அறிவிப்பு • காலக்கெடு முடிந்தது]')+'\n':'')+source.title+'\n'+list.map(r=>label(r.task)+' — '+date(r.date)+(r.time?' · '+r.time:'')).join('\n')+'\n'+source.author+'\n'+(source.url||t('Check the original notice.','மூல அறிவிப்பைச் சரிபார்க்கவும்.'))+'\n'+t('Check for newer notices before acting.','புதிய அறிவிப்பு உள்ளதா பார்க்கவும்.')+'\nDateProof';
 dialog(t('Preview before sharing','பகிரும் முன் பார்க்கவும்'),'<pre id="preview"></pre><p class="fine">'+t('Only the schedule and source are included. Your original message stays private.','அட்டவணையும் ஆதாரமும் மட்டும். உங்கள் செய்தி இதில் சேர்க்கப்படவில்லை.')+'</p><div class="actions"><button id="save">'+t('Save text','சேமி')+'</button><button class="primary" id="copy">'+t('Copy text','நகலெடு')+'</button></div>');
 txt('preview',message);
 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(message);txt('copy',t('Copied ✓','நகலெடுத்தது ✓'))}catch{const r=document.createRange();r.selectNodeContents($('preview'));getSelection().removeAllRanges();getSelection().addRange(r);txt('copy',t('Select & copy','நகலெடுக்கவும்'))}};
 $('save').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([message],{type:'text/plain;charset=utf-8'}));a.download='DateProof.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)};
}
$('help').onclick=()=>dialog(t('How DateProof works','பயன்படுத்தும் முறை'),'<p>'+t('1. Choose the exact event and year. View dates opens the schedule and original source. You can also add a notice from a PDF or pasted text.','1. நிகழ்வையும் ஆண்டையும் தேர்வு செய்யவும். PDF அல்லது உரை மூலமாகவும் அறிவிப்பு சேர்க்கலாம்.')+'</p><p>'+t('2. Paste one task and one full date. Use 24 March 2025 or DD/MM/YYYY. DateProof compares that task with the current and previous dates in this schedule.','2. ஒரு செயலையும் ஒரு முழுத் தேதியையும் உள்ளிடவும். உதாரணம் 24 மார்ச் 2025. அட்டவணையின் பழைய மற்றும் புதிய தேதிகள் ஒப்பிடப்படும்.')+'</p><p>'+t('3. Check the evidence before sharing. This tool does not authenticate sources, verify whole messages or fetch updates. No account, tracking script or cloud inference. Reloading clears custom schedules.','3. பகிரும் முன் ஆதாரத்தைப் பார்க்கவும். அறிவிப்பின் உண்மைத்தன்மை, செய்தியின் மற்ற பகுதிகள் அல்லது புதிய மாற்றங்கள் சரிபார்க்கப்படாது. பக்கத்தை மீண்டும் திறந்தால் சேர்த்த அறிவிப்புகள் அழியும்.')+'</p>');
$('en').onclick=()=>language(false);$('ta').onclick=()=>language(true);
$('review').onclick=review;$('close').onclick=()=>$('modal').close();
$('source').onchange=()=>{
 const useExample=!$('claim').value||source.examples?.includes($('claim').value);
 source=sources.find(s=>s.id===$('source').value);options();
 if(useExample)$('claim').value=source.examples?.[0]||'';
 run(false);
};
$('claim').oninput=()=>{dirty=true;render()};
$('clear').onclick=()=>{$('claim').value='';$('claim').oninput();$('claim').focus()};
$('check').onclick=()=>run();
if(location.hash==='#time')source=sources.find(s=>s.id==='nchm');
$('claim').value=source.examples[0];answer=check($('claim').value,source);language(false);
