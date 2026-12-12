import assert from 'node:assert/strict';
import {encodeBinary,decodeBinary,encodeWorld,decodeWorld,payloadBytes} from '../network-binary.mjs';
import {worldDelta,wireSnapshot} from '../network-wire.mjs';
const N=12, now=1797078600000;
const world={phase:'playing',mapKind:'arena',mapId:'test',tick:0,epoch:now,at:now,endAt:now+180000,players:{},items:{}};
for(let i=0;i<N;i++){world.players['player_'+String(i).padStart(2,'0')+'_firebase_uid_123456789']={x:i,y:0,z:-i,vy:0,grounded:true,walking:false,jump:0,jumpSeq:0,landSeq:0,landUntil:0,name:'Pemain '+i,avatar:{character:'yellow',hue:i,tag:'日本語🙂'},actorType:'player',angle:0,hp:100,score:0,deadUntil:0,teleportSeq:0,held:'',action:'idle',actionUntil:0,conn:'',inputSeq:0,inputAt:0,inputX:0,inputZ:0,damageSeq:0,chargeAt:0,actionSerial:0,pick:0,hit:0,throw:0,cooldown:0};world.items['prop'+i]={kind:'light',x:i,z:-i,y:0,state:'ground',holder:'',vx:0,vz:0,vy:0,owner:'',expires:0,resetX:i,resetZ:-i}}
const canon=x=>JSON.stringify(x,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
const same=(a,b)=>assert.equal(canon(a),canon(b));
const apply=(base,patch)=>{const out=JSON.parse(JSON.stringify(base));for(const [path,v] of Object.entries(patch)){const keys=path.split('/');let row=out;for(const k of keys.slice(0,-1))row=row[k]??={};const k=keys.at(-1);if(v===null)delete row[k];else row[k]=v}return out};
const unusual={unicode:'é日本🙂',empty:'',bool:[true,false,null],int:[0,31,32,-1,1797078600000,Number.MAX_SAFE_INTEGER],float:[-1.234,1/3,1e-100],nested:{unknown:true},surrogate:'\ud800'};
same(decodeBinary(encodeBinary(unusual)),unusual);
assert.throws(()=>decodeBinary(Uint8Array.of(7,99)));
assert.throws(()=>decodeBinary(Uint8Array.of(32,0)));
let previous=wireSnapshot(world),packed=encodeWorld(previous),remote=packed;
same(decodeWorld(packed),previous);
const initial={json:payloadBytes(previous),packed:payloadBytes(packed)};
let json=0,binary=0,min=Infinity,max=-Infinity;
for(let t=1;t<=300;t++){world.tick=t;world.at=now+t*100;
 for(const [i,p] of Object.values(world.players).entries()){p.x+=.123+i*.001;p.z-=.087;p.angle=t*.003;p.inputSeq=t;p.inputAt=world.at;p.inputX=.5;p.inputZ=-.25;p.action='move';if(t===1)p.conn='00000000-1111-2222-3333-444444444444';if(t%30===0){p.hp-=1;p.damageSeq++;p.unknownEffect={active:true,rate:1/3}}}
 if(t===100)delete world.items.prop0;if(t===150)world.items.newItem={x:1,y:0,z:2,kind:'heavy',state:'ground'};if(t===200)delete Object.values(world.players)[0].unknownEffect;
 if(t%10===0){world.items.prop1.x+=.23;world.items.prop1.vx=.45}
 const next=wireSnapshot(world),nextPacked=encodeWorld(next),a=worldDelta(next,previous),b=worldDelta(nextPacked,packed);
 remote=apply(remote,b);same(decodeWorld(remote),next);
 const ja=Math.min(payloadBytes(a),payloadBytes(next)),ba=Math.min(payloadBytes(b),payloadBytes(nextPacked));json+=ja;binary+=ba;min=Math.min(min,1-ba/ja);max=Math.max(max,1-ba/ja);previous=next;packed=nextPacked;
}
console.log(JSON.stringify({initial,updates:300,json,binary,saving:1-binary/json,min,max}));
