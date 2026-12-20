const {test}=require('node:test');
const assert=require('node:assert/strict');
const {parseAngles,planCoverage,exportPlan}=require('./engine.js');
const sample=[8,37,63,112,143,169,213,242,276,335];
test('sample finds the missed shots including uneven gap placement',()=>{
 const p=planCoverage(sample,35);
 assert.equal(p.largest,59);
 assert.deepEqual(p.additions,[87,191,305]);
 assert.equal(p.finalLargest,34);
});
test('gap crossing zero is repaired without choosing angle 360',()=>{
 const p=planCoverage([30,90,150,210,270,330],45);
 assert.deepEqual(p.arcs.at(-1).extra,[0]);
 assert.equal(p.arcs.at(-1).span,60);
});
test('single reading creates a complete circle; one degree fills all stops',()=>{
 const p=planCoverage([359],1);
 assert.equal(p.largest,360);
 assert.equal(p.additions.length,359);
 assert.equal(p.finalLargest,1);
 assert.equal(new Set([...p.original,...p.additions]).size,360);
});
test('duplicates do not change the plan; input order is preserved',()=>{
 const input=[120,0,240,0];
 const out=planCoverage(input,120);
 assert.deepEqual(input,[120,0,240,0]);
 assert.deepEqual(out.original,[0,120,240]);
 assert.equal(out.duplicateCount,1);
 assert.deepEqual(out.additions,[]);
});
test('validates the text and underlying numeric API',()=>{
 assert.deepEqual(parseAngles('  9, 3\n359 '),[9,3,359]);
 for(const bad of ['', '31.5', '3x', '-2', '360', ',,']) assert.throws(()=>parseAngles(bad));
 for(const bad of [0,181,3.5,NaN]) assert.throws(()=>planCoverage([0],bad));
 assert.throws(()=>planCoverage([],35));
 assert.throws(()=>planCoverage(['8'],35));
});
test('CSV lists chronological dial stops, each exactly once, with fixed statuses',()=>{
 assert.equal(exportPlan(planCoverage([240,120,0],70)),
  'angle_degrees,status\r\n0,recorded\r\n60,capture\r\n120,recorded\r\n180,capture\r\n240,recorded\r\n300,capture\r\n');
});
test('agrees with an independent shortest-path oracle for 320 deterministic cases',()=>{
 let seed=2915;
 const random=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed%n;};
 for(let trial=0;trial<320;trial++){
   const original=[...new Set(Array.from({length:1+random(30)},()=>random(360)))];
   const max=1+random(100), start=original[0];
   const required=new Set(original.map(x=>(x-start+360)%360));
   const shortest=Array(361).fill(Infinity);shortest[0]=0;
   for(let pos=0;pos<360;pos++){
     for(let j=pos+1;j<=Math.min(360,pos+max);j++){
       shortest[j]=Math.min(shortest[j],shortest[pos]+(j===360||required.has(j)?0:1));
       if(required.has(j)) break;
     }
   }
   const p=planCoverage(original,max);
   assert.equal(p.additions.length,shortest[360]);
   const final=[...p.original,...p.additions].sort((a,b)=>a-b);
   assert.equal(new Set(final).size,final.length);
   for(let i=0;i<final.length;i++) assert.ok((final[i+1]??final[0]+360)-final[i]<=max);
 }
});
