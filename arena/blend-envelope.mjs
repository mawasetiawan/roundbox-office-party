// Finite-duration crossfade starting from the current weight, not a reset pose.
export function advanceBlend(row,target,dt,duration,initial=false){
 if(initial||duration<=0){row.fade=null;return target}
 let f=row.fade;
 if(!f||Math.abs(f.target-target)>1e-7||f.duration!==duration){f={start:row.weight,target,duration,elapsed:0};row.fade=f}
 f.elapsed=Math.min(duration,f.elapsed+Math.max(0,dt));const u=f.elapsed/duration,s=u*u*(3-2*u);
 return u>=1?target:f.start+(target-f.start)*s
}
