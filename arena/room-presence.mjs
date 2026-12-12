// Room-scoped state machine. No network writes, no UI, no gameplay decisions.
export const PRESENCE_TTL=16000;
const fresh=(p,now)=>p&&Number.isFinite(Number(p.at))&&now-Number(p.at)<PRESENCE_TTL;
export function createRoomPresence({self,room,host,now=()=>Date.now(),emit=()=>{}}){
 const records=new Map();let closed=false;
 return {update(meta,presence){
  if(closed)return;
  const t=now(),members=meta?.members||{};
  if(!meta||meta.phase==='closed'){
   closed=true;
   if(host&&host!==self){const row=records.get(host);emit({id:host,name:members[host]?.name||row?.name||'Host',state:'left',host:true,roomClosed:true})}
   return;
  }
  // Never emit roster removals for the local user or other rooms.
  for(const [id,row] of records)if(!Object.hasOwn(members,id)){records.delete(id);emit({id,name:row.name,state:'left',host:id===host})}
  for(const [id,member] of Object.entries(members)){
   if(id===self)continue;
   let row=records.get(id);
   if(!row){row={name:member.name||'Player',state:'unknown',since:t,missingSince:null};records.set(id,row)}
   row.name=member.name||row.name;
   const connections=Object.values(presence?.[id]||{}).filter(p=>fresh(p,t)&&p.room===room);
   let next;
   if(connections.length){row.missingSince=null;next=connections.some(p=>p.activity!=='away')?'active':'away'}
   else{
    row.missingSince??=t;
    // Unknown roster member may be joining and has not published presence yet.
    // Known peer may reconnect quickly; give a short grace when its row disappears.
    const grace=row.state==='unknown'?PRESENCE_TTL:2000;
    if(t-row.missingSince<grace)continue;
    next='offline';
   }
   if(next===row.state)continue;
   const prev=row.state;row.state=next;
   if(prev==='unknown'&&next==='active')continue;
   emit({id,name:row.name,state:next,previous:prev,host:id===host});
  }
 },clear(){closed=true;records.clear()}};
}
