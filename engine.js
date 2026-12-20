'use strict';
const limit = (n, lo, hi, label) => {
  if (!Number.isInteger(n) || n < lo || n > hi) throw new Error(label + ' must be a whole number from ' + lo + ' to ' + hi + '.');
  return n;
};

function parseAngles(value) {
  if (typeof value !== 'string' || !value.trim()) throw new Error('Enter at least one recorded angle.');
  if (value.length > 3000) throw new Error('Keep the angle list under 3,000 characters.');
  const parts = value.trim().split(/[\s,]+/);
  if (parts.length > 360) throw new Error('Enter no more than 360 readings.');
  return parts.map(token => {
    if (!/^\d{1,3}$/.test(token)) throw new Error('Use whole-degree readings from 0 to 359, separated by spaces or commas.');
    return limit(Number(token),0,359,'Angle');
  });
}
function planCoverage(angles, maxGap) {
  limit(maxGap, 1, 180, 'Maximum spacing');
  if (!Array.isArray(angles) || angles.length < 1 || angles.length > 360) throw new Error('Enter 1 to 360 recorded angles.');
  const original = [...new Set(angles.map(a => limit(a,0,359,'Angle')))].sort((a,b) => a-b);
  const arcs = original.map((start,i) => {
    const end = i + 1 < original.length ? original[i+1] : original[0] + 360;
    const span = end-start;
    const intervals = Math.ceil(span / maxGap);
    const extra = Array.from({length:intervals-1},(_,j)=>(start+Math.floor((j+1)*span/intervals))%360);
    return { start, end:end%360, span, wrap:end>=360, extra, finalSpan:Math.ceil(span/intervals) };
  });
  return {
    original, duplicateCount: angles.length-original.length, maxGap, arcs,
    additions:arcs.flatMap(a=>a.extra).sort((a,b)=>a-b),
    largest:Math.max(...arcs.map(a=>a.span)),
    finalLargest:Math.max(...arcs.map(a=>a.finalSpan))
  };
}
function exportPlan(plan) {
  return 'angle_degrees,status\r\n'+[
    ...plan.original.map(a=>[a,'recorded']),
    ...plan.additions.map(a=>[a,'capture'])
  ].sort((a,b)=>a[0]-b[0]).map(a=>a.join(',')).join('\r\n')+'\r\n';
}
if (typeof module==='object') module.exports={parseAngles,planCoverage,exportPlan};
