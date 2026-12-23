'use strict';
const assert=require('node:assert/strict');
global.DP=require('./engine');
const {auditLines,report}=require('./batch');
const [c,i,n]=DP.sources;
const m={id:'custom',rows:[{task:'apply',date:'2027-01-10',previous:'2026-12-18'}]};
const examples=[
 [c,'unclear','CUET விண்ணப்பிக்க கடைசி நாள் மார்ச் 24, 2025 அல்ல'],
 [c,'unclear','The application deadline was never 24 March 2025'],
 [c,'unclear','Applications postponed past 24 March 2025'],
 [n,'zone','NCHM JEE registration deadline 1 April 2026 at 5 PM UK time'],
 [c,'year','CUET UG 2026 application form deadline 24 March 2026'],
 [c,'unclear','Apply by 24 March 2025?'],
 [c,'unclear','Applications won’t close on 24 March 2025'],
 [c,'unclear',"Applications don't close on 24 March 2025"],
 [c,'unclear','விண்ணப்பம் 24 மார்ச் 2025 ஒத்திவைப்பு'],
 [c,'unclear','கட்டணம் 25 மார்ச் 2025 கிடையாது'],
 [c,'unclear','CUET apply 24 March 2025 illa'],
 [c,'unclear','Application deadline moved beyond 24 March 2025'],
 [c,'unclear','Application date 24 March 2025 canceled'],
 [c,'unclear','Apply by 24 March 2025 allA'],
 [c,'unclear','CUET விண்ணப்பிக்க 24 மார்ச் 2025 அ\u200bல்ல'],
 [n,'zone','NCHM JEE registration 1 April 2026 at 5pm London time'],
 [n,'zone','NCHM JEE registration 1 April 2026 at 5 pm GMT'],
 [n,'zone','NCHM JEE registration 1 April 2026 at 5 PM UTC+1'],
 [n,'zone','NCHM JEE registration 1 April 2026 at 5 PM BST'],
 [n,'zone','NCHM JEE registration 1 April 2026 at 5 PM லண்டன் நேரம்'],
 [n,'zone','NCHM JEE registration 2 April 2026 at 5 PM UK time'],
 [n,'time','NCHM JEE registration 1 April 2026 5 pm XYZ'],
 [n,'match','NCHM JEE registration 1 April 2026 5 PM IST.'],
 [n,'match','NCHM JEE registration 5 PM IST on 1 April 2026'],
 [n,'clock','NCHM JEE registration 1 April 2026 11:50 PM IST'],
 [n,'match','NCHM JEE fee 1 April 2026 11:50 PM IST'],
 [i,'year','IRYS submit by 1 January 2026'],
 [i,'wrong','IRYS submit by 31 December 2026'],
 [i,'match','IRYS submit by 1 January 2027 11:59 PM IST'],
 [c,'match','CUET விண்ணப்பிக்க கடைசி நாள் 24 மார்ச் 2025'],
 [m,'year','Application deadline 10 January 2026'],
 [m,'old','Application deadline 18 December 2026'],
 [m,'match','Application deadline 10 January 2027']
];
for(const [source,expected,text] of examples){
 const actual=DP.check(text,source);
 assert.equal(actual.kind,expected,text);
 const [line]=auditLines(text,source);
 assert.equal(line.kind,expected,text);
 const state=expected==='match'?'match':['old','clock','wrong'].includes(expected)?'fix':'review';
 assert.equal(line.state,state,text);
 const csv=report([line],source);
 assert.ok(csv.includes('1,'+state+','+expected+',')&&!csv.includes(text));
}
console.log(examples.length+' additional single, batch and CSV cases passed.');
