// Provider boundary. A provider owns identity, persistence, timestamps, subscriptions,
// atomic multi-path updates and transactions. It must implement their semantics, not just names.
const required=['R','systemRef','push','onValue','onDisconnect','serverTimestamp','query','limitToLast','tagged','set','update','remove','get','runTransaction','login'];
let registered=null;
export function registerNetworkTransport(factory){if(factory!==null&&typeof factory!=='function')throw TypeError('Transport factory must be a function or null');registered=factory}
export async function resolveNetworkTransport(factory){const selected=factory||registered||(await import('./network-firebase.mjs?v=0.3.80')).createFirebaseTransport;const t=await selected();for(const k of required)if(typeof t?.[k]!=='function')throw TypeError('Network transport missing '+k);return t}
