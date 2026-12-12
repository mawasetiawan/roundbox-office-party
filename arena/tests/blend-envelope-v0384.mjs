import assert from 'node:assert/strict';
import {advanceBlend} from '../blend-envelope.mjs';
import {rotationKeyframeAudit} from '../animation-keyframe-audit.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8);
const r={weight:0};r.weight=advanceBlend(r,1,1/60,.1);near(r.weight,2/27);
const prev=r.weight;r.weight=advanceBlend(r,0,0,.1);near(r.weight,prev);
for(let i=0;i<6;i++)r.weight=advanceBlend(r,0,1/60,.1);near(r.weight,0);
for(let i=0;i<6;i++)r.weight=advanceBlend(r,1,1/60,.1);near(r.weight,1);
const a={weight:1},b={weight:0};for(let i=0;i<6;i++){a.weight=advanceBlend(a,0,1/60,.1);b.weight=advanceBlend(b,1,1/60,.1);near(a.weight+b.weight,1)}
const q=deg=>[0,Math.sin(deg*Math.PI/360),0,Math.cos(deg*Math.PI/360)];
const track=(name,values)=>({name:name+'.quaternion',getValueSize:()=>4,times:[0,1/24],values});
const audit=rotationKeyframeAudit({tracks:[track('thigh',[...q(0),...q(150)]),track('sign',[0,0,0,1,0,0,0,-1]),track('small',[...q(0),...q(10)])]});
assert.equal(audit.count,1);assert.equal(audit.top[0].degrees,150);assert.equal(audit.top[0].bone,'thigh');
console.log('Crossfade envelope and quaternion audit passed');
