'use strict';
// A line number identifies the original message locally. Exports omit messages.
function auditLines(input,schedule){
 const lines=input.split(/\r?\n/).map((s,i)=>({s:s.trim(),line:i+1})).filter(o=>o.s);
 if(!lines.length||lines.length>100||lines.some(o=>o.s.length>700))throw RangeError('1–100 lines, up to 700 characters each');
 return lines.map(({line,s})=>{
  const result=DP.check(s,schedule);
  const state=result.kind==='match'?'match':['wrong','clock','swap','old'].includes(result.kind)?'fix':'review';
  return {line,state,kind:result.kind,task:result.row?.task||'',expected:result.row?.date||'',time:result.row?.time||'',found:result.observed||'',claimed:result.claimedTime||''};
 });
}
function report(rows,schedule){
 // Only fixed enums, generated dates and row numbers enter the CSV.
 return ['line,status,reason,task,message_day,message_time,notice_day,notice_time,source',
 ...rows.map(r=>[r.line,r.state,r.kind,r.task,r.found,r.claimed,r.expected,r.time,schedule.id].join(','))].join('\r\n');
}
if(typeof module!=='undefined')module.exports={auditLines,report};
else $('batch').onclick=()=>{
 const schedule=source, sample=schedule.examples;
 dialog(t('Check a group of messages','பல செய்திகளைச் சரிபார்க்க'),
 '<div class="evidence">'+noticeLink()+'</div><p>'+t('Paste up to 100 messages for this one notice, one per line. Only use one deadline per message.','இந்த அறிவிப்புக்கான 100 செய்திகள் வரை, வரிக்கு ஒரு தேதி மட்டும் உள்ளிடவும்.')+'</p>'+
 '<textarea id="bulk" aria-label="Messages" maxlength="70100" placeholder="'+t('One message per line','வரிக்கு ஒரு செய்தி')+'"></textarea><div class="actions">'+(sample?'<button id="load">'+t('Try 4 examples','4 உதாரணங்கள்')+'</button>':'')+'<button class="primary" id="audit">'+t('Check all','சரிபார்')+'</button></div><div id="list" aria-live="polite"></div><p class="fine">'+t('CSV includes line numbers, reason codes and dates. Original messages and custom event names are omitted. Check the source before forwarding.','CSV-ல் வரி எண்கள், காரணம், தேதிகள் உள்ளன. செய்தி மற்றும் நிகழ்வுப் பெயர் சேர்க்கப்படாது.')+'</p>');
 const box=$('bulk');
 box.oninput=()=>$('list').replaceChildren();
 if(sample)$('load').onclick=()=>{box.value=sample.join('\n');box.oninput()};
 $('audit').onclick=()=>{
  let rows;
  try{rows=auditLines(box.value,schedule)}catch{return txt('list',t('Use 1–100 lines of up to 700 characters each.','1–100 வரிகள். ஒரு வரிக்கு 700 எழுத்துகள் வரை.'))}
  const groups={fix:t('Fix','திருத்தம்'),review:t('Review','ஆய்வு'),match:t('Match','சரி')};
  const reasons={zone:t('Check time zone','நேர மண்டலம்'),swap:t('Wrong task','வேறு செயல்'),clock:t('Wrong time','நேரம் தவறு'),wrong:t('Date differs','தேதி வேறு'),old:t('Old date','பழைய தேதி'),match:t('Matches','சரி'),unclear:t('Ambiguous','குழப்பம்'),task:t('Check task','செயல் தேவை'),scope:t('Check event','நிகழ்வு'),year:t('Check year','ஆண்டு'),time:t('Check time','நேரம்'),missing:t('No date','தேதி இல்லை')};
  const counts=Object.keys(groups).map(g=>rows.filter(r=>r.state===g).length+' '+groups[g]).join(' · ');
  const priority={fix:0,review:1,match:2};
  $('list').innerHTML='<div class="line"><strong>'+counts+'</strong><button id="csv">CSV ↓</button></div><div style="overflow:auto;max-height:260px"><table><thead><tr><th>#</th><th>'+t('Result','முடிவு')+'</th><th>'+t('In the notice','அறிவிப்பில்')+'</th></tr></thead><tbody>'+
   [...rows].sort((a,b)=>priority[a.state]-priority[b.state]).map(r=>'<tr><td><button class="bare" data-line="'+r.line+'">'+r.line+' ↗</button></td><td>'+reasons[r.kind]+'</td><td>'+(r.task?label(r.task)+'<br>'+date(r.expected)+' '+r.time:'—')+'</td></tr>').join('')+'</tbody></table></div><p class="fine">'+t('Select a line number to inspect it in the main checker. Closing clears this batch.','விவரத்திற்கு வரி எண்ணைத் தேர்ந்தெடுக்கவும். மூடும்போது இந்தத் தொகுப்பு அழியும்.')+'</p>';
  $('list').querySelectorAll('[data-line]').forEach(b=>b.onclick=()=>{
   const line=box.value.split('\n')[+b.dataset.line-1];$('modal').close();$('claim').value=line.trim();run()
  });
  $('csv').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([report(rows,schedule)],{type:'text/csv;charset=utf-8'}));a.download='DateProof-checks.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)};
  $('list').scrollIntoView({block:'nearest'});
 };
};
