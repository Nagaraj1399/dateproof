const assert = require('node:assert/strict');
const {sources,check,dates}=require('./engine');
const [cuet,irys,nchm]=sources;
// Hand-authored regression cases. The control only asks whether the date is present.
const cases={
 swap:['Application due 25 March 2025','24 Mar 2025 fee payment','CUET கட்டணம் கடைசி நாள் 24 மார்ச் 2025','Corrections close 25/03/2025','Apply by March 28, 2025','CUET UG fee 28.03.2025'],
 old:['NCHM JEE apply 25 January 2026','NCHM JEE registration closes on 25 March 2026','Form closes 22 March 2025','கட்டணம் 23 மார்ச் 2025','Corrections deadline 26-03-2025','Register by 22nd March 2025','விண்ணப்பிக்க 2025-03-22'],
 match:['NCHM JEE pay by 1 Apr 2026 11.50 p.m.','NCHM JEE apply 1 April 2026 5 PM','IRYS submit by 01/01/2027 11:59 PM','Apply by 24 March 2025','CUET application fees due 25 Mar 2025','CUET UG corrections close March 28th, 2025','விண்ணப்பிக்க மார்ச் 24 2025','கட்டணம் 25/03/2025','Submit your form by 2025-03-24','Application date 24-Mar-2025','திருத்தம் 28 மார்ச் 2025','IRYS submit by 1 January 2027','IRYS பதிவு கடைசி நாள் 01/01/2027'],
 wrong:['Pay by 16 April 2025','IRYS submit 31 Dec 2026','Apply on 24 March 2026','Apply by 2025-03-01'],
 clock:['Apply 24 March 2025 at 5pm','NCHM JEE registration ends 1 April 2026 at 11:50 PM IST.','NCHM JEE கட்டணம் 1 ஏப்ரல் 2026 5:00 PM','NCHM JEE apply 1 April 2026 at 5 am'],
 time:['Fee 25 March 2025 midnight','IRYS register 01/01/2027 11:59 PM','NCHM JEE apply 1 Apr 2026 17:00','Apply March 24 2025 13:30 PM','Apply 24 March 2025 5 PM or 6 PM'],
 task:['Deadline 24 March 2025','Fees and correction 25 March 2025','Last date for applicaton 24 March 2025','IRYS payment 1 January 2027','Apply and pay 24 March 2025'],
 unclear:['Apply 31 February 2025','Apply 29 Feb 2025','Apply 25 March 2025 or 24 March 2025','Apply from 24 March 2025','Do not pay on 25 March 2025','Application opens 24 March 2025','Applications 22–24 March 2025','கட்டணம் 25 மார்ச் 2025 இல்லை'],
 year:['Pay on 25 March','CUET 2026 apply 24 March 2025'],
 missing:['Tomorrow','Submit now','', 'Apply by Friday'],
 scope:['NEET registration 24 March 2025','CUET PG apply 24 March 2025']
};
let count=0,falseAccept=0,miss=0;
for(const [expected,claims] of Object.entries(cases))for(const claim of claims){
 const source=claim.startsWith('IRYS')?irys:claim.startsWith('NCHM')?nchm:cuet;
 const got=check(claim,source).kind;
 if(got!==expected){miss++;console.error({claim,got,expected})}
 if(expected!=='match'&&dates(claim).some(d=>source.rows.some(r=>r.date===d.iso)))falseAccept++;
 count++;
}
console.log({count,passed:count-miss,dateOnlyFalseAccepts:falseAccept,expectedMatches:cases.match.length});
assert.equal(miss,0);
