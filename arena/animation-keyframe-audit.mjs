// Inspect adjacent quaternion keyframes, independent of mixer weights or frame rate.
export function rotationKeyframeAudit(clip){
 const anomalies=[];let count=0;
 for(const t of clip.tracks||[]){if(!t.name.endsWith('.quaternion')||t.getValueSize()!==4)continue;
  for(let i=1;i<t.times.length;i++){const dt=t.times[i]-t.times[i-1];if(!(dt>0))continue;const a=Array.from(t.values.slice((i-1)*4,i*4)),b=Array.from(t.values.slice(i*4,(i+1)*4));const norm=Math.hypot(...a)*Math.hypot(...b);if(!norm)continue;const deg=2*Math.acos(Math.min(1,Math.abs(a.reduce((s,v,k)=>s+v*b[k],0)/norm)))*180/Math.PI,rate=deg/dt;if(deg<45||rate<1000)continue;count++;anomalies.push({bone:t.name.slice(0,-11),from:+t.times[i-1].toFixed(4),to:+t.times[i].toFixed(4),degrees:+deg.toFixed(2),degreesPerSecond:Math.round(rate)})}}
 anomalies.sort((a,b)=>b.degreesPerSecond-a.degreesPerSecond);return {count,top:anomalies.slice(0,12)}
}
