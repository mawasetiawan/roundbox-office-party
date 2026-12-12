// Animation retarget aliases only; never change skin-binding identity.
export function retargetBoneKey(name){
 let n=String(name||'').replace(/^.*[|:]/,'').replace(/^mixamorig[0-9]*[_ .:-]*/i,'').replace(/_\d+$/,'').toLowerCase();
 const suffix=n.match(/^(.*?)[_. -]([lr])$/);if(suffix)n=(suffix[2]==='l'?'left':'right')+suffix[1];
 n=n.replace(/[^a-z0-9]/g,'');
 const aliases={pelvis:'hips',hip:'hips',rootmotion:'root',neck01:'neck',neck1:'neck'};
 if(aliases[n])return aliases[n];
 const side=n.match(/^(left|right)(.*)$/);if(!side)return n;
 const limb={clavicle:'shoulder',upperarm:'arm',lowerarm:'forearm',wrist:'hand',thigh:'upleg',upperleg:'upleg',calf:'leg',shin:'leg',lowerleg:'leg',ankle:'foot',ball:'toebase',toe:'toebase'};
 return side[1]+(limb[side[2]]||side[2])
}
