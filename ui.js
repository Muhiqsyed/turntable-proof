'use strict';
const el=id=>document.getElementById(id);
const names=['angles','spacing','setup','error','headline','summary','dial','gaps','suggestions','csv','sample','details'];
const ui=Object.fromEntries(names.map(n=>[n,el(n)]));
const fixture='8, 37, 63, 112, 143, 169, 213, 242, 276, 335';
let current=null;
const pt=(a,r)=>[(150+r*Math.sin(a*Math.PI/180)).toFixed(2),(145-r*Math.cos(a*Math.PI/180)).toFixed(2)];
function arc(start,span,r){
 const [x,y]=pt(start,r),[u,v]=pt(start+span,r);
 if(span===360){const [a,b]=pt(start+180,r);return 'M '+x+' '+y+' A '+r+' '+r+' 0 0 1 '+a+' '+b+' A '+r+' '+r+' 0 0 1 '+x+' '+y;}
 return 'M '+x+' '+y+' A '+r+' '+r+' 0 '+(span>180?1:0)+' 1 '+u+' '+v;
}
function viewDial(p){
 const base='<circle cx="150" cy="145" r="99" fill="none" stroke="#b9b29c" stroke-width="1"/><circle cx="150" cy="145" r="80" fill="none" stroke="#d9d2be"/><path d="M130 145H170 M150 125V165" stroke="#c6c1af"/>';
 const ticks=Array.from({length:36},(_,i)=>{
  const a=i*10,[x,y]=pt(a,111),[u,v]=pt(a,i%9===0?120:116);
  return '<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="#8b8573"/>';
 }).join('');
 const labels='<text x="150" y="18" text-anchor="middle">0°</text><text x="282" y="149" text-anchor="middle">90°</text><text x="150" y="280" text-anchor="middle">180°</text><text x="17" y="149" text-anchor="middle">270°</text>';
 if(!p){ui.dial.innerHTML=base+ticks+labels;return;}
 const large=p.arcs.filter(a=>a.extra.length).map(a=>'<path d="'+arc(a.start,a.span,99)+'" stroke="#923d2d" stroke-width="6" fill="none"/>').join('');
 const originals=p.original.map(a=>{const[x,y]=pt(a,99);return '<circle cx="'+x+'" cy="'+y+'" r="4.1" fill="#245969" stroke="#fdf9ec" stroke-width="1"><title>'+a+'° recorded</title></circle>';}).join('');
 const suggested=p.additions.map(a=>{const[x,y]=pt(a,87);return '<rect x="'+(Number(x)-3.8)+'" y="'+(Number(y)-3.8)+'" width="7.6" height="7.6" transform="rotate(45 '+x+' '+y+')" fill="#f1d95c" stroke="#5b4912"><title>'+a+'° retake</title></rect>';}).join('');
 ui.dial.innerHTML=base+ticks+labels+large+originals+suggested;
}
function invalidate(message,error=''){
 current=null;ui.csv.disabled=true;ui.headline.textContent=message;ui.summary.textContent='';ui.details.hidden=true;
 ui.error.textContent=error;viewDial(null);
}
function check(){
 let p;
 try{
  const value=ui.spacing.value.trim();
  if(!/^\d{1,3}$/.test(value))throw new Error('Maximum spacing must be a whole number from 1 to 180.');
  p=planCoverage(parseAngles(ui.angles.value),Number(value));
 }catch(error){invalidate('No current plan',error.message);return;}
 current=p;ui.csv.disabled=false;ui.error.textContent='';ui.details.hidden=false;
 ui.headline.textContent=p.additions.length===0?'Coverage complete':p.additions.length+' extra '+(p.additions.length===1?'shot':'shots')+' needed';
 ui.summary.textContent=p.original.length+' recorded · Largest gap '+p.largest+'° → '+p.finalLargest+'°'+(p.duplicateCount?' · '+p.duplicateCount+' duplicate '+(p.duplicateCount===1?'reading':'readings')+' ignored':'');
 viewDial(p);
 ui.suggestions.replaceChildren();ui.gaps.replaceChildren();
 for(const a of p.additions){const badge=document.createElement('span');badge.className='new';badge.textContent=a+'°';ui.suggestions.append(badge);}
 if(!p.additions.length){ui.suggestions.textContent='No extra angles.';const li=document.createElement('li');li.textContent='All gaps are within '+p.maxGap+'°.';ui.gaps.append(li);}
 for(const a of p.arcs.filter(a=>a.extra.length)){
  const li=document.createElement('li');li.textContent=a.start+'° to '+a.end+'°'+(a.wrap?' across 0°':'')+' · '+a.span+'° gap · add '+a.extra.length;ui.gaps.append(li);
 }
}
function sample(){ui.angles.value=fixture;ui.spacing.value='35';check();}
ui.setup.addEventListener('submit',e=>{e.preventDefault();check();});
for(const input of [ui.angles,ui.spacing])input.addEventListener('input',()=>invalidate('Check changed readings'));
ui.sample.addEventListener('click',sample);
ui.csv.addEventListener('click',()=>{
 if(!current)return;
 const url=URL.createObjectURL(new Blob([exportPlan(current)],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='turntable-retake-plan.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
sample();
