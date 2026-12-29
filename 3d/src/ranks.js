// What a ranking says after a run. Plain words, no drawing. r: {list:[{rank,score,name,me}], mine, total}, best first
export function standing(r,nf){const m=r?.mine;if(!m)return'';
  if(m.rank===1){const b=r.list.find(q=>!q.me);return b?b.score===m.score?`Bu hafta birincisin, ${b.name} ile aynı puanda`:`Bu hafta birincisin. ${b.name} ${nf(m.score-b.score)} puan geride`:'Bu hafta birincisin';}
  const i=r.list.findIndex(q=>q.me),l=r.list.at(-1),a=i>0?r.list[i-1]:i<0&&l?.rank===m.rank-1?l:null; // further down than the list goes nobody knows who is next
  return`Bu hafta ${m.rank}. sıradasın.`+(a?` Önündeki ${a.name} ${nf(a.score-m.score)} puan ileride`:'');}
// the lines to be shown: the list, and himself below it when he is further down than it goes
export const rows=r=>{const l=(r?.list||[]).map(q=>({...q}));if(r?.mine&&!l.some(q=>q.me))l.push({...r.mine,me:true,far:true});return l;};
