/* DateProof compares one deadline claim against a human-reviewed schedule. */
(function(scope){
'use strict';
const months=['January ஜனவரி','February பிப்ரவரி','March மார்ச்','April ஏப்ரல்','May மே','June ஜூன்','July ஜூலை','August ஆகஸ்ட்','September செப்டம்பர்','October அக்டோபர்','November நவம்பர்','December டிசம்பர்'].map(s=>s.split(' '));
const names=new Map();
months.forEach(([en,ta],i)=>[en,en.slice(0,3),ta].forEach(v=>names.set(v.toLowerCase(),i+1)));
names.set('sept',9);
const mo='('+[...names.keys()].sort((a,b)=>b.length-a.length).join('|')+')';
const re=new RegExp('(?<![\\da-z])(?:'+[/(\d{4})-(\d\d?)-(\d\d?)|(\d\d?)[/.](\d\d?)[/.](\d{4})|(\d\d?)-(\d\d?)-(\d{4})|(\d\d?)(?:st|nd|rd|th)?[ \-]+/.source,mo,/(?:[,\s-]+(\d{4}))?|/.source,mo,/\s+(\d\d?)(?:st|nd|rd|th)?(?:[,\s-]+(\d{4}))?/.source].join('')+')(?![\\da-z])','gi');
const pad=n=>String(n).padStart(2,'0');
function dates(s){
  return [...s.toLowerCase().matchAll(re)].map(m=>{
    const y=+(m[1]||m[6]||m[9]||m[12]||m[15]||0),month=+(m[2]||m[5]||m[8]||names.get(m[11]||m[13])),day=+(m[3]||m[4]||m[7]||m[10]||m[14]);
    const t=new Date(Date.UTC(y||2000,month-1,day));
    const valid=(!y||y>=1900)&&t.getUTCMonth()===month-1&&t.getUTCDate()===day;
    return {iso:(y||'????')+'-'+pad(month)+'-'+pad(day),valid,raw:m[0],pos:m.index};
  });
}
function fmt(iso,ta=false){
  const [y,m,d]=iso.split('-');
  return +d+' '+(ta?months[m-1][1]:months[m-1][0].slice(0,3))+(y==='????'?'':' '+y);
}
const labels={apply:['Application','விண்ணப்பம்'],fee:['Fee payment','கட்டணம்'],edit:['Corrections close','திருத்தம் முடிவு'],submit:['Project submission','திட்டம் சமர்ப்பித்தல்'],exam:['Exam','தேர்வு'],interview:['Interview','நேர்காணல்'],register:['Registration','பதிவு']};
const words={
apply:'application applications apply applying applied விண்ணப்பம் விண்ணப்பிக்க விண்ணப்பத்தை விண்ணப்பிப்பது விண்ணப்பிக்கலாம் form forms',
fee:'fee fees payment payments pay paying paid transaction கட்டணம் கட்டணத்தை செலுத்த பணம் kaasu kattanam',
edit:'edit editing edits correction corrections திருத்தம் திருத்த திருத்தங்கள் மாற்றம்',
submit:'submit submission submissions upload project demo சமர்ப்பிக்க சமர்ப்பிப்பு திட்டம்',
exam:'exam exams examination தேர்வு தேர்வுக்கு தேர்வுத்',
interview:'interview interviews நேர்காணல்',
register:'registration registering register registrations பதிவு பதிவுக்கு'
};
// Trigram nearest-neighbour suggestions never authorize a date match.
function grams(s){const z='^'+s+'$';return new Set(Array.from({length:s.length},(_,i)=>z.slice(i,i+3)))}
const vocab=Object.entries(words).flatMap(([task,line])=>line.split(' ').map(w=>({task,w,g:grams(w)})));
function classify(s,rows){
  const hits=new Set(), tokens=s.toLowerCase().match(/[\p{L}\p{M}]+/gu)||[];
  let hint='',best=.59;
  for(const token of tokens){
    const exact=vocab.find(x=>x.w===token);
    if(exact){hits.add(exact.task);continue}
    if(token.length<5)continue;
    const g=grams(token);
    for(const v of vocab){
      let n=0;for(const a of g)if(v.g.has(a))n++;
      const sim=2*n/(g.size+v.g.size);
      if(sim>best){hint=v.task;best=sim}
    }
  }
  if(hits.has('apply')&&hits.has('submit')&&/submit(?:ting|s|sions?)?\s+(?:the |your |of )?(?:application|form)/i.test(s))hits.delete('submit');
  if(hits.has('fee')&&/application fees?/i.test(s)&&!/\bapply\b/i.test(s))hits.delete('apply');
  if(!rows.some(r=>r.task==='register')&&hits.delete('register'))hits.add('apply');
  if(hits.has('exam')&&hits.size>1&&/exam (fee|application|registration)/i.test(s))hits.delete('exam');
  return {hits:[...hits],hint};
}
// A date in a denial, change notice or question isn't a confirmed cutoff.
function uncertain(extra){
  return /\b(?:never|neither|nor|cannot|false|incorrect|wrong|unconfirmed|rumou?rs?|postpon\w*|reschedul\w*|defer\w*|withdrawn|cancell?ation|canceled|extended|extension|moved|changed|instead|beyond|past|until further notice|maybe|tentative|alla|illai|illa)\b|n['’]t\b|[?？]|அல்ல(?!து)|இல்ல|கிடையாது|ஒத்தி|மாற்றப்பட|மாற்றப்பட்ட|நீட்டிக்|நீட்டிப்ப|ரத்து|தவறான|பொய்|அல்லது/u.test(extra.toLowerCase());
}
function outsideIST(extra){
  return /\b(?:uk|u\.k|us time|local time|london|pacific|eastern|central|british|singapore|dubai|new york|australian|sri lanka|irish|israel|utc|gmt|pst|est|bst|cst|cet|cest|pdt|edt|cdt|mdt|mst|aest|aedt|et|pt|jst|sgt|hst|gst|pkt|bdt|eet|eest|nzst|nzt|hkt)\b|லண்டன்|இங்கிலாந்து|உள்ளூர் நேரம்/i.test(extra);
}
// Only compare explicit 12-hour AM/PM claims. Other formats stay in review.
function clock(text) {
  const cleaned=text.replace(/\b(?:19|20)\d{2}\b/g,'');
  const pattern=/\b(0?[1-9]|1[0-2])(?:[:.]([0-5]\d))?\s*([ap])\.?m\b\.?/gi;
  const matches=[...cleaned.matchAll(pattern)];
  if(matches.length!==1||/\d|\b(?:before|after|noon|midnight|morning|evening|night)\b|மணி/i.test(cleaned.replace(pattern,' ')))return null;
  // Unknown trailing zone labels also need review. Allow the date after the time.
  const tail=cleaned.slice(matches[0].index+matches[0][0].length);
  if(!/^[\s,().!-]*(?:(?:IST|India(?:n)? Standard Time|India time|இந்திய நேரம்)[\s,().!-]*)?(?:(?:on\s+)?DATE[\s,().!-]*)?(?:IST[\s,().!-]*)?$/i.test(tail))return null;
  const [,hour,minute,period]=matches[0];
  return Number(hour)+':'+(minute||'00')+' '+period.toUpperCase()+'M IST';
}
function check(s,source){
  s=s.normalize('NFC').replace(/[\u200b-\u200d\ufeff]/g,'');
  const {hits,hint}=classify(s,source.rows), ds=dates(s),extra=s.replace(re,' DATE ');
  if(!s.trim()||!ds.length)return {kind:'missing'};
  if(uncertain(extra))return {kind:'unclear'};
  if(outsideIST(extra))return {kind:'zone'};
  if(ds.length!==1||!ds[0].valid||/\b(?:not|no|cancelled|except|fake|opens?|starts?|begins?|from|tomorrow|yesterday|next|utc|gmt|pst|est)\b|இல்லை|தொடக்கம்|\d\s*(?:to|–|-)\s*DATE\b|\bDATE\s*(?:to|–|-)\s*\d/i.test(extra))return {kind:'unclear'};
  if(source.id==='cuet'&&/\b(jee|neet|irys|pg|gate|cat|upsc|tnpsc|cbse|nchm)\b/i.test(s)||source.id==='irys'&&/\b(cuet|jee|neet|gate|tnpsc|cbse)\b/i.test(s)||source.id==='nchm'&&(/\b(cuet|neet|irys|gate|cbse|main|advanced)\b/i.test(s)||(/\bjee\b/i.test(s)&&!/\bnchm\b/i.test(s))))return {kind:'scope'};
  const row=source.rows.find(r=>r.task===hits[0]);
  if(hits.length!==1||!row)return {kind:'task',hint:hits.length===0?hint:''};
  const observed=ds[0].iso, data={row,observed};
  const year=extra.match(/\b(?:19|20)\d{2}\b/g)||[];
  if(observed.startsWith('?')||year.some(y=>y!==observed.slice(0,4)))return {kind:'year',...data};
  // A documented previous date is valid evidence even across New Year.
  const knownDates=[row.date,row.previous,...(row.history||[])];
  const inWindow=source.opens && observed>=source.opens && observed<=row.date;
  if(observed.slice(0,4)!==row.date.slice(0,4)&&!knownDates.includes(observed)&&!inWindow)return {kind:'year',...data};
  if(observed!==row.date){
    if(observed===row.previous||row.history?.includes(observed))return {kind:'old',...data};
    const other=source.rows.find(r=>r.date===observed&&r.task!==row.task);
    return {kind:other?'swap':'wrong',other,...data};
  }
  if(/\d/.test(extra.replace(/\b(?:19|20)\d{2}\b/g,''))||/\b(noon|midnight|morning|evening|night)\b|மணி/i.test(extra)){
    const claimedTime=clock(extra);
    if(!claimedTime||!row.time)return {kind:'time',...data};
    const other=source.rows.find(r=>r.task!==row.task&&r.date===observed&&r.time===claimedTime);
    return {kind:claimedTime===row.time?'match':'clock',claimedTime,other,...data};
  }
  return {kind:'match',...data};
}
const sources=[
{id:'cuet',title:'CUET (UG) 2025',author:'NTA · 22 Mar 2025 · p. 1',url:'https://nta.ac.in/Download/Notice/Notice_20250322175559.pdf',archive:true,
rows:[{task:'apply',previous:'2025-03-22',date:'2025-03-24',time:'11:50 PM IST'},{task:'fee',previous:'2025-03-23',date:'2025-03-25',time:'11:50 PM IST'},{task:'edit',previous:'2025-03-26',date:'2025-03-28',time:'11:50 PM IST'}],
examples:['CUET UG alert! Last day to apply is 25 March 2025. Please share with your class.','CUET விண்ணப்பிக்க கடைசி நாள் 22 மார்ச் 2025','CUET fee payment closes on 25 March 2025','CUET deadline is 24 March 2025']},
{id:'irys',title:'IRYS Prove & Build',opens:'2026-12-11',author:'Hack2skill · Roadmap · 23 Dec 2026',url:'https://hack2skill.com/event/irys_hackathon/dashboard/roadmap',
rows:[{task:'submit',date:'2027-01-01',time:'11:59 PM IST'},{task:'register',date:'2027-01-01'}],
examples:['IRYS project submission deadline is 31 December 2026.','IRYS திட்டம் சமர்ப்பிக்க கடைசி நாள் 1 ஜனவரி 2027','Last day to register is 1 January 2027','Submit tomorrow']}];
sources.push({id:'nchm',title:'NCHM JEE 2026',author:'NTA · 25 Mar 2026 · p. 1',archive:true,
url:'https://nta.ac.in/Download/Notice/Notice_20260325204921.pdf',
prior:'https://nta.ac.in/Download/Notice/Notice_20260115163131.pdf',
rows:[{task:'apply',previous:'2026-03-25',history:['2026-01-25'],date:'2026-04-01',time:'5:00 PM IST'},{task:'fee',date:'2026-04-01',time:'11:50 PM IST'}],
examples:['NCHM JEE registration ends 1 April 2026 at 11:50 PM IST.','NCHM JEE விண்ணப்பிக்க கடைசி நாள் 25 மார்ச் 2026','NCHM JEE fee due 01/04/2026 at 11:50 PM','NCHM JEE application 1 April 2026 at 17:00']});
const api={dates,fmt,classify,check,sources,labels};
if(typeof module!=='undefined')module.exports=api;else scope.DP=api;
})(globalThis);
